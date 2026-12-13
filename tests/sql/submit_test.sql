\set ON_ERROR_STOP on
-- payload válido
create temp table t_payload as select jsonb_build_object(
  'client_id','11111111-1111-4111-8111-111111111111','version_id','code-2.1.1','policy_version','privacidad-2026-12-v1',
  'user_agent','test','event_slug','workshop-1',
  'participant', jsonb_build_object('email','Maria@Example.com','full_name','María Gómez','profession','Agente inmobiliaria','sector','inmobiliario','city','','social','','whatsapp','','goal','Más clientes','stage','no_strategy'),
  'consents', jsonb_build_array(jsonb_build_object('purpose','processing','granted',true), jsonb_build_object('purpose','marketing','granted',false)),
  'answers', jsonb_build_object('q1',4,'q2',4,'q3',4,'q4',4,'q5',4,'q6',4,'q7',3,'q8',3,'q9',3,'q10',3,'q11',2,'q12',2,'q13',3,'q14',3,'q15',3,'q16',3),
  'complementary','{}'::jsonb,'scores',jsonb_build_object('C',75,'O',62.5,'D',37.5,'E',50),'code_index',56.25,'level','Consolidación',
  'profile','The Strategist','priority','D','growth_mode','organic','report','{}'::jsonb,'source',jsonb_build_object('event','workshop-1')) p;

select 'primer envío' as caso, * from submit_assessment((select p from t_payload));
select 'reintento (idempotente)' as caso, * from submit_assessment((select p from t_payload));
select 'filas' as caso, (select count(*) from participants) participantes, (select count(*) from assessments) diagnosticos,
       (select count(*) from answers) respuestas, (select count(*) from consent_records) consentimientos,
       (select e.slug from assessments a join events e on e.id=a.event_id limit 1) evento,
       (select email from participants limit 1) email_normalizado;

-- incompleto: debe fallar y NO dejar nada a medias
\set ON_ERROR_STOP off
select submit_assessment(jsonb_set(jsonb_set((select p from t_payload),'{client_id}','"22222222-2222-4222-8222-222222222222"'),'{answers}', '{"q1":4}'));
-- sin consentimiento de procesamiento: debe fallar y revertir el participante nuevo
select submit_assessment(jsonb_set(jsonb_set(jsonb_set((select p from t_payload),'{client_id}','"33333333-3333-4333-8333-333333333333"'),'{participant,email}','"otra@example.com"'),'{consents}','[{"purpose":"processing","granted":false}]'));
-- puntaje fuera de rango
select submit_assessment(jsonb_set(jsonb_set((select p from t_payload),'{client_id}','"44444444-4444-4444-8444-444444444444"'),'{scores,C}','150'));
\set ON_ERROR_STOP on
select 'después de errores' as caso, (select count(*) from participants) participantes, (select count(*) from assessments) diagnosticos,
       (select count(*) from answers) respuestas, (select count(*) from consent_records) consentimientos;
-- permisos: anon no puede ejecutar ni leer
set role anon;
\set ON_ERROR_STOP off
select submit_assessment('{}'::jsonb);
select count(*) from participants;
reset role;
