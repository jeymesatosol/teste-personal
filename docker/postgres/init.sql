-- Init script do PostgreSQL — executado APENAS na primeira criação do volume.
-- Cria role de aplicação separada do superuser (DAT §7, RNF003).

DO
$$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'personal_sound_app') THEN
        CREATE ROLE personal_sound_app WITH LOGIN PASSWORD 'CHANGE_ME_VIA_ENV';
    END IF;
END
$$;

-- Permissões básicas: o usuário da aplicação só fala com o schema do projeto.
GRANT CONNECT ON DATABASE personal_sound TO personal_sound_app;
GRANT USAGE, CREATE ON SCHEMA public TO personal_sound_app;

-- Extensões úteis (UUIDs e texto case-insensitive para buscas — RF012/RNF003).
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "citext";
