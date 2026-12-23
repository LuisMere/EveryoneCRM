-- Amounts are optional, but never negative.
alter table public.deals add constraint deals_amount_not_negative check (amount >= 0);

-- Moves a deal to a place in a stage and renumbers that stage, all or nothing.
-- Returns false when the deal does not exist or belongs to someone else.
-- security invoker: it runs with the caller's permissions, so RLS still applies.
create function public.move_deal(p_deal_id uuid, p_stage text, p_index integer)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_owner uuid := (select auth.uid());
begin
  -- Two moves at the same time by the same user wait for each other.
  perform 1 from public.deals where owner_id = v_owner order by id for update;

  if not exists (select 1 from public.deals where id = p_deal_id and owner_id = v_owner) then
    return false;
  end if;

  with others as (
    select id, row_number() over (order by position, created_at desc, id) - 1 as place
    from public.deals
    where owner_id = v_owner and stage = p_stage and id <> p_deal_id
  ),
  target as (
    select least(greatest(p_index, 0), (select count(*) from others)) as place
  ),
  renumbered as (
    select others.id, others.place + (others.place >= target.place)::integer as place
    from others cross join target
    union all
    select p_deal_id, target.place from target
  )
  update public.deals
  set stage = p_stage, position = renumbered.place
  from renumbered
  where deals.id = renumbered.id and deals.owner_id = v_owner;

  return true;
end;
$$;

revoke execute on function public.move_deal(uuid, text, integer) from public, anon;
grant execute on function public.move_deal(uuid, text, integer) to authenticated;
