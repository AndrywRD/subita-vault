SÚBITA Vault — Documento de Arquitetura (MVP)
1) Visão geral

O SÚBITA Vault é uma plataforma web para publicar vídeos autorais da marca SÚBITA Studio (film maker / cultura / bastidores), com:

Página pública para assistir vídeos (feed + página do vídeo)

Área admin (apenas você) para fazer upload, criar/editar metadados e publicar/despublicar

Upload real (arquivo MP4) enviado diretamente para um object storage, sem passar pelo backend

Armazenamento + entrega com custo mínimo, evitando custos de egress

2) Objetivos
Objetivos do MVP

Upload de vídeo (MP4) pela área admin

Vídeos publicados aparecem no feed público

Página do vídeo com player HTML5

Metadados persistidos no banco

Deploy do front e do backend

Projeto bem documentado (README, prints, diagrama simples e checklist)

Objetivos de curto prazo (após MVP)

Thumbnails (upload separado)

Tags e coleções (ex.: Bastidores, Ensaios, Curtas)

Pesquisa e filtro

Player com UX melhor (autoplay controlado, skeleton, etc.)

3) Não-objetivos (por enquanto)

Para manter o projeto entregável e “estágio-friendly”:

Sem transcoding/HLS no MVP (streaming adaptativo)

Sem analytics avançado

Sem múltiplos usuários/admins

Sem moderação/denúncia (você controla o que publica)

4) Stack escolhida

Frontend: Next.js + TypeScript

Backend: FastAPI + Pydantic

Banco: PostgreSQL

Storage de vídeo: Cloudflare R2 (free tier + egress muito favorável)

Deploy do front: Vercel

Deploy do backend + DB: (sugestão) Render/Fly/Railway (escolher depois; arquitetura não depende disso)

5) Principais decisões de arquitetura
5.1 Upload direto para o storage (sem passar pelo backend)

O vídeo NÃO deve ser enviado ao FastAPI como arquivo completo (evita:
timeout, custo, latência e CPU).

Estratégia:

Front pede ao backend uma URL assinada de upload (presigned PUT).

Front faz PUT do arquivo direto no R2.

Front chama endpoint de “confirmar upload”.

Backend marca o vídeo como published e ele aparece no público.

5.2 Conteúdo público

Vídeos publicados terão URL pública de reprodução (via R2 public bucket ou via proxy/CDN).
Como é público, o MVP pode usar link direto, e o backend fica responsável por:

controlar status (published/unpublished)

proteger endpoints admin

manter integridade do catálogo

Observação: Mesmo sendo público, você ainda pode usar URLs assinadas de leitura se preferir controle. Mas pro MVP “public”, link direto é ok.

5.3 Admin único (autenticação simples e segura)

Um único usuário admin (você)

Login com JWT

Protege endpoints de admin e geração de URL de upload

6) Requisitos funcionais
Público

Ver feed de vídeos publicados

Abrir página de vídeo individual

Assistir vídeo no player (HTML5 video)

Exibir título, descrição, data, tags (opcional no MVP)

Admin

Login

Criar vídeo (metadados)

Gerar upload URL

Fazer upload do arquivo

Confirmar upload

Publicar / despublicar

Editar título/descrição

Remover vídeo (soft delete no MVP)

7) Requisitos não funcionais

UX rápida (carregamento progressivo)

Upload resiliente (tratamento de falhas)

Segurança mínima (JWT, validações)

Custo previsível (free-friendly)

Documentação forte (para recrutadores)

8) Modelo de dados (Postgres)
Tabela: users

id UUID PK

email TEXT UNIQUE NOT NULL

password_hash TEXT NOT NULL

role TEXT NOT NULL (ex.: admin)

created_at TIMESTAMP

Tabela: videos

id UUID PK

title TEXT NOT NULL

description TEXT NULL

slug TEXT UNIQUE NOT NULL (para URL amigável)

status TEXT NOT NULL (draft | uploading | published | failed)

visibility TEXT NOT NULL (public)

storage_key TEXT NOT NULL (caminho no bucket)

public_url TEXT NULL (se usar URL pública no R2)

content_type TEXT NOT NULL (ex.: video/mp4)

size_bytes BIGINT NOT NULL

created_at TIMESTAMP NOT NULL

published_at TIMESTAMP NULL

deleted_at TIMESTAMP NULL

(Opcional) Tabela: tags

id UUID PK

name TEXT UNIQUE

(Opcional) Tabela: video_tags

video_id UUID FK

tag_id UUID FK

9) Fluxos do sistema
9.1 Fluxo de publicação (Admin)

Admin faz login e recebe JWT

Admin cria o registro do vídeo (draft)

Admin solicita upload URL (informando filename, content_type, size)

Front faz upload direto para o storage (PUT)

Front confirma upload (backend verifica e publica)

Vídeo aparece no feed público

9.2 Fluxo público de consumo

Usuário acessa /videos

Front chama API pública /videos?status=published

Clica em um vídeo → /videos/[slug]

Player usa public_url do vídeo (ou URL assinada se optar por isso)

10) API do backend (contrato)
Auth

POST /auth/login

body: { email, password }

response: { access_token, token_type }

Público

GET /videos

query: page, limit

response: lista de vídeos publicados

GET /videos/{slug}

response: detalhes do vídeo

Admin (JWT obrigatório)

POST /admin/videos

cria draft

PATCH /admin/videos/{id}

edita metadados

POST /admin/videos/{id}/upload-request

body: { filename, content_type, size_bytes }

response: { upload_url, storage_key }

POST /admin/videos/{id}/confirm-upload

marca como published e salva public_url (ou valida o objeto no bucket)

POST /admin/videos/{id}/unpublish

DELETE /admin/videos/{id}

recomendado: soft delete com deleted_at

11) Estratégia de storage (R2)
Organização dos arquivos no bucket

videos/{video_id}/source.mp4

(futuro) videos/{video_id}/thumb.jpg

(futuro) videos/{video_id}/hls/master.m3u8 + segmentos

Validações no upload-request

content_type permitido: video/mp4

size_bytes permitido: (se “tanto faz”, ainda assim recomenda-se um teto no backend, ex.: 1GB)

filename sanitizado (remover espaços estranhos etc.)

12) Frontend (Next) — páginas e componentes
Rotas públicas

/ ou /videos: feed de vídeos

/videos/[slug]: página do vídeo

Rotas admin

/admin/login

/admin/videos

/admin/videos/new

/admin/videos/[id]/edit

Componentes principais

VideoCard

VideoPlayer

UploadDropzone (com progresso)

AdminGuard (verifica token)

13) Estrutura de repositórios
Opção A: Monorepo (recomendado)
subita-vault/
  apps/
    web/        # Next.js
    api/        # FastAPI
  packages/
    shared/     # types/validações compartilhadas (opcional)
  infra/
    docker/     # compose local
  README.md

Opção B: Dois repos

subita-vault-web

subita-vault-api

Monorepo costuma facilitar para estágio (uma história só, um README só).

14) Ambiente local (dev)
Requisitos

Node LTS

Python 3.11+

Docker (recomendado) para Postgres local

Rodando Postgres local (docker)

container postgres exposto na porta 5432

database: subita_vault

user/password: local/local

Variáveis de ambiente (exemplo)

API (.env)

DATABASE_URL=postgresql+psycopg://...

JWT_SECRET=...

R2_ENDPOINT_URL=...

R2_ACCESS_KEY=...

R2_SECRET_KEY=...

R2_BUCKET=...

R2_PUBLIC_BASE_URL=... (se usar URL pública)

CORS_ORIGINS=http://localhost:3000

WEB (.env.local)

NEXT_PUBLIC_API_BASE_URL=http://localhost:8000

Importante: manter .env fora do git.

15) Deploy (MVP)
Front

Deploy na plataforma de front

Configurar NEXT_PUBLIC_API_BASE_URL apontando pro backend

Backend + DB

Subir API (FastAPI) em um PaaS simples

Provisionar Postgres (no mesmo PaaS ou separado)

Rodar migrations automaticamente (ou manual no primeiro deploy)

Storage

Criar bucket no R2

Configurar domínio público (se escolher URL pública)

Configurar CORS do bucket para aceitar PUT do domínio do front

16) Segurança mínima

Admin endpoints exigem JWT

Senha armazenada com hash forte (bcrypt/argon2)

Rate limit simples no login (opcional)

Validação de tamanho + content-type no upload-request

CORS restrito ao domínio do front

Soft delete para evitar remoções acidentais

17) Observabilidade (simples, mas profissional)

Logs estruturados no backend (request id)

Endpoint /health

Erros de upload detalhados no front

(opcional) Sentry depois

18) Testes (MVP)
Backend

Teste de auth (login)

Teste de criação/listagem de vídeos

Teste de permissões admin

Front

Sem testes no MVP (ok), mas manter componentes simples e tipados

(se der tempo) Playwright para fluxo admin login + criação

19) Roadmap / Milestones
Milestone 1 — Base

Setup monorepo

Postgres local

FastAPI com auth (admin)

Next com páginas base

Milestone 2 — Upload real

upload-request

upload direto pro bucket

confirm-upload

feed público

Milestone 3 — Polimento

UI admin boa

README forte + prints + vídeo demo

Deploy end-to-end

20) Critérios de pronto (Definition of Done)

Upload funciona do browser até o bucket

Vídeo publicado aparece no feed público

Player funciona em desktop e mobile

Admin protegido por login

Projeto com README explicando arquitetura e como rodar

Deploy publicado e linkado no LinkedIn/GitHub

Anexos
A) Checklist do README (para recrutador)

O que é o projeto (2 linhas)

Funcionalidades do MVP

Stack

Arquitetura (diagrama simples)

Como rodar local

Variáveis de ambiente

Deploy (links)

Prints do admin + feed

“Desafios e aprendizados” (CORS, upload direto, JWT, migrations)

B) Diagrama simples (texto)

Web (Next) → API (FastAPI) → Postgres

Web (Next) → R2 (upload PUT direto)

API gera URL assinada → Web usa URL → upload → API confirma → público consome