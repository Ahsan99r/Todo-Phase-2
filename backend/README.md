---
title: Todo Backend
emoji: 🚀
colorFrom: blue
colorTo: green
sdk: docker
pinned: false
app_port: 7860
---

# Todo Backend API

This is the backend for the Todo application, built with FastAPI and PostgreSQL.

## Deployment

This directory is configured to be deployed to Hugging Face Spaces using Docker.

### Environment Variables

Make sure to set the following secrets in your Hugging Face Space settings:

- `DATABASE_URL`: Your PostgreSQL connection string.
- `BETTER_AUTH_SECRET`: Your JWT secret key.
