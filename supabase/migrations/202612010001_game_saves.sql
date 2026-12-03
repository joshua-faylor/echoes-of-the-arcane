create table if not exists public.game_saves (
    user_id uuid primary key references auth.users(id) on delete cascade,
    state jsonb not null,
    version bigint not null default 1,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- Relational projections support account isolation, reporting and future guild/war queries.
-- The aggregate JSON row above remains the transaction snapshot used by the mobile client.
create table if not exists public.player_characters (
    user_id uuid primary key references auth.users(id) on delete cascade,
    name text not null,
    avatar_presentation text not null check (avatar_presentation in ('Masculine', 'Feminine')),
    active_class text not null check (active_class in ('Wizard', 'Necromancer')),
    currency bigint not null default 0 check (currency >= 0),
    upgrade_material bigint not null default 0 check (upgrade_material >= 0)
);

create table if not exists public.character_classes (
    user_id uuid not null references auth.users(id) on delete cascade,
    class_name text not null check (class_name in ('Wizard', 'Necromancer')),
    class_progress_id uuid not null,
    level integer not null check (level >= 1),
    xp bigint not null default 0 check (xp >= 0),
    current_health integer not null check (current_health >= 0),
    max_health integer not null check (max_health >= 1),
    base_stats jsonb not null,
    active_loadout_id uuid not null,
    last_region_number integer,
    map_x double precision not null check (map_x between 0 and 1),
    map_y double precision not null check (map_y between 0 and 1),
    encounter_defeat_times jsonb not null default '{}'::jsonb,
    primary key (user_id, class_name)
);

create table if not exists public.loadouts (
    user_id uuid not null references auth.users(id) on delete cascade,
    class_name text not null,
    loadout_id uuid not null,
    position smallint not null check (position between 1 and 3),
    custom_name text,
    skill_ids jsonb not null,
    equipped_gear_by_slot jsonb not null,
    primary key (user_id, class_name, loadout_id),
    foreign key (user_id, class_name) references public.character_classes(user_id, class_name) on delete cascade
);

create table if not exists public.gear_inventory (
    user_id uuid not null,
    class_name text not null,
    item_id uuid not null,
    definition_id text not null,
    item_level integer not null check (item_level >= 1),
    rarity text not null check (rarity in ('Common', 'Rare', 'Epic', 'Legendary')),
    acquired_at timestamptz not null,
    upgrade_count integer not null default 0 check (upgrade_count >= 0),
    primary key (user_id, class_name, item_id),
    foreign key (user_id, class_name) references public.character_classes(user_id, class_name) on delete cascade
);

create table if not exists public.skill_progress (
    user_id uuid not null,
    class_name text not null,
    skill_id text not null,
    level integer not null check (level >= 1),
    xp bigint not null default 0 check (xp >= 0),
    primary key (user_id, class_name, skill_id),
    foreign key (user_id, class_name) references public.character_classes(user_id, class_name) on delete cascade
);

create table if not exists public.region_progress (
    user_id uuid not null,
    class_name text not null,
    region_number integer not null check (region_number >= 1),
    is_unlocked boolean not null default false,
    has_visited boolean not null default false,
    boss_defeated boolean not null default false,
    primary key (user_id, class_name, region_number),
    foreign key (user_id, class_name) references public.character_classes(user_id, class_name) on delete cascade
);

create table if not exists public.active_battles (
    user_id uuid primary key references auth.users(id) on delete cascade,
    battle_id uuid not null,
    class_name text not null,
    encounter_id text not null,
    started_at timestamptz not null,
    battle_state jsonb not null
);

create table if not exists public.economy_ledger (
    id uuid primary key,
    user_id uuid not null references auth.users(id) on delete cascade,
    created_at timestamptz not null,
    kind text not null,
    currency_delta bigint not null default 0,
    material_delta bigint not null default 0,
    class_name text,
    note text not null,
    entry jsonb not null
);

create index if not exists economy_ledger_user_time_idx
    on public.economy_ledger(user_id, created_at desc);

alter table public.game_saves enable row level security;
alter table public.economy_ledger enable row level security;
alter table public.player_characters enable row level security;
alter table public.character_classes enable row level security;
alter table public.loadouts enable row level security;
alter table public.gear_inventory enable row level security;
alter table public.skill_progress enable row level security;
alter table public.region_progress enable row level security;
alter table public.active_battles enable row level security;

drop policy if exists "players can read their own game save" on public.game_saves;
create policy "players can read their own game save"
    on public.game_saves for select to authenticated
    using ((select auth.uid()) = user_id);

drop policy if exists "players can read their own economy history" on public.economy_ledger;
create policy "players can read their own economy history"
    on public.economy_ledger for select to authenticated
    using ((select auth.uid()) = user_id);

do $$
declare table_name text;
begin
    foreach table_name in array array['player_characters', 'character_classes', 'loadouts', 'gear_inventory', 'skill_progress', 'region_progress', 'active_battles']
    loop
        execute format('drop policy if exists %I on public.%I', 'players can read own ' || table_name, table_name);
        execute format('create policy %I on public.%I for select to authenticated using ((select auth.uid()) = user_id)', 'players can read own ' || table_name, table_name);
    end loop;
end $$;

revoke insert, update, delete on public.game_saves from anon, authenticated;
revoke insert, update, delete on public.economy_ledger from anon, authenticated;
revoke insert, update, delete on public.player_characters, public.character_classes, public.loadouts,
    public.gear_inventory, public.skill_progress, public.region_progress, public.active_battles from anon, authenticated;
grant select on public.game_saves, public.economy_ledger, public.player_characters, public.character_classes,
    public.loadouts, public.gear_inventory, public.skill_progress, public.region_progress, public.active_battles to authenticated;

create or replace function public.commit_game_save(
    p_user_id uuid,
    p_expected_version bigint,
    p_state jsonb
) returns bigint
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
    next_version bigint;
    ledger_item jsonb;
    class_item jsonb;
    loadout_item jsonb;
    loadout_ordinal smallint;
    gear_item jsonb;
    skill_item jsonb;
    region_item jsonb;
begin
    if auth.role() <> 'service_role' then
        raise exception 'trusted service role required' using errcode = '42501';
    end if;

    if p_expected_version = 0 then
        insert into public.game_saves(user_id, state, version)
        values (p_user_id, p_state, 1)
        on conflict (user_id) do nothing;
        if not found then
            raise exception 'save already exists' using errcode = '40001';
        end if;
        next_version := 1;
    else
        update public.game_saves
        set state = p_state, version = version + 1, updated_at = now()
        where user_id = p_user_id and version = p_expected_version
        returning version into next_version;
        if next_version is null then
            raise exception 'save changed; reload and retry' using errcode = '40001';
        end if;
    end if;

    insert into public.player_characters(user_id, name, avatar_presentation, active_class, currency, upgrade_material)
    values (p_user_id, p_state#>>'{character,name}', p_state#>>'{character,avatarPresentation}', p_state#>>'{character,activeClass}',
            (p_state#>>'{character,currency}')::bigint, (p_state#>>'{character,upgradeMaterial}')::bigint)
    on conflict (user_id) do update set name = excluded.name, avatar_presentation = excluded.avatar_presentation,
        active_class = excluded.active_class, currency = excluded.currency, upgrade_material = excluded.upgrade_material;

    delete from public.character_classes where user_id = p_user_id;
    for class_item in select value from jsonb_array_elements(coalesce(p_state->'classes', '[]'::jsonb))
    loop
        insert into public.character_classes(user_id, class_name, class_progress_id, level, xp, current_health, max_health, base_stats, active_loadout_id, last_region_number, map_x, map_y, encounter_defeat_times)
        values (p_user_id, class_item->>'characterClass', (class_item->>'id')::uuid, (class_item->>'level')::integer,
                (class_item->>'xp')::bigint, (class_item->>'currentHealth')::integer, (class_item->>'maxHealth')::integer,
                class_item->'baseStats', (class_item->>'activeLoadoutID')::uuid, nullif(class_item->>'lastRegionNumber', '')::integer,
                (class_item->>'mapX')::double precision, (class_item->>'mapY')::double precision,
                coalesce(class_item->'encounterDefeatTimes', '{}'::jsonb));

        for loadout_item, loadout_ordinal in select value, ord::smallint from jsonb_array_elements(coalesce(class_item->'loadouts', '[]'::jsonb)) with ordinality as t(value, ord)
        loop
            insert into public.loadouts(user_id, class_name, loadout_id, position, custom_name, skill_ids, equipped_gear_by_slot)
            values (p_user_id, class_item->>'characterClass', (loadout_item->>'id')::uuid, loadout_ordinal,
                    nullif(loadout_item->>'customName', 'null'), coalesce(loadout_item->'skillIDs', '[]'::jsonb),
                    coalesce(loadout_item->'equippedGearBySlot', '{}'::jsonb));
        end loop;

        for gear_item in select value from jsonb_array_elements(coalesce(class_item->'inventory', '[]'::jsonb))
        loop
            insert into public.gear_inventory(user_id, class_name, item_id, definition_id, item_level, rarity, acquired_at, upgrade_count)
            values (p_user_id, class_item->>'characterClass', (gear_item->>'id')::uuid, gear_item->>'definitionID',
                    (gear_item->>'itemLevel')::integer, gear_item->>'rarity', (gear_item->>'acquiredAt')::timestamptz,
                    coalesce((gear_item->>'upgradeCount')::integer, 0));
        end loop;

        for skill_item in select value from jsonb_array_elements(coalesce(class_item->'unlockedSkills', '[]'::jsonb))
        loop
            insert into public.skill_progress(user_id, class_name, skill_id, level, xp)
            values (p_user_id, class_item->>'characterClass', skill_item->>'definitionID',
                    (skill_item->>'level')::integer, (skill_item->>'xp')::bigint);
        end loop;

        for region_item in select value from jsonb_array_elements(coalesce(class_item->'regionProgress', '[]'::jsonb))
        loop
            insert into public.region_progress(user_id, class_name, region_number, is_unlocked, has_visited, boss_defeated)
            values (p_user_id, class_item->>'characterClass', (region_item->>'regionNumber')::integer,
                    (region_item->>'isUnlocked')::boolean, (region_item->>'hasVisited')::boolean, (region_item->>'bossDefeated')::boolean);
        end loop;
    end loop;

    if coalesce(p_state->'activeBattle', 'null'::jsonb) <> 'null'::jsonb then
        insert into public.active_battles(user_id, battle_id, class_name, encounter_id, started_at, battle_state)
        values (p_user_id, (p_state#>>'{activeBattle,id}')::uuid, p_state#>>'{character,activeClass}',
                p_state#>>'{activeBattle,encounterID}', (p_state#>>'{activeBattle,startedAt}')::timestamptz, p_state->'activeBattle');
    else
        delete from public.active_battles where user_id = p_user_id;
    end if;

    for ledger_item in select value from jsonb_array_elements(coalesce(p_state->'economy', '[]'::jsonb))
    loop
        insert into public.economy_ledger(id, user_id, created_at, kind, currency_delta, material_delta, class_name, note, entry)
        values (
            (ledger_item->>'id')::uuid,
            p_user_id,
            coalesce((ledger_item->>'createdAt')::timestamptz, now()),
            coalesce(ledger_item->>'kind', 'unknown'),
            coalesce((ledger_item->>'currencyDelta')::bigint, 0),
            coalesce((ledger_item->>'materialDelta')::bigint, 0),
            ledger_item->>'className',
            coalesce(ledger_item->>'note', ''),
            ledger_item
        ) on conflict (id) do nothing;
    end loop;

    return next_version;
end;
$$;

revoke all on function public.commit_game_save(uuid, bigint, jsonb) from public, anon, authenticated;
grant execute on function public.commit_game_save(uuid, bigint, jsonb) to service_role;

-- Supabase Auth's admin delete cascades through every linked table by user_id.
