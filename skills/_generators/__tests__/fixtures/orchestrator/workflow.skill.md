---
name: workflow
version: 1.0.0
type: orchestrator
description: Orchestrator that coordinates alpha and beta.
triggers:
  - workflow
depends-on:
  - alpha
  - beta
tags:
  - workflow
---

# Workflow

Coordinates alpha and beta skills.
