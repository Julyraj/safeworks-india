-- Extend the private journal in place so existing answers and their identifiers survive an upgrade.
alter table learning_entries drop constraint learning_entries_stage_check;
alter table learning_entries add column choice smallint;
alter table learning_entries add constraint learning_entries_stage_check check (
    stage in ('attempt','review','portfolio','evidence','defence','read','recognition','decision','transfer','record')
);
alter table learning_entries add constraint learning_entries_choice_check check (
    case when stage in ('recognition','decision','transfer')
         then choice is not null and choice between 0 and 2 else choice is null end
);
