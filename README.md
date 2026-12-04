# German Helper

A full-stack web application with a React frontend, containerized with Docker Compose, provisioned on Oracle Cloud Infrastructure (OCI) using Terraform and Ansible, and deployed automatically via CI/CD.

---

## Architecture & Tech Stack

* **Frontend:** React
* **Containerization:** Docker & Docker Compose (`docker-compose-v2`)
* **Cloud Infrastructure:** Oracle Cloud Infrastructure (OCI) — Ubuntu VM
* **Infrastructure as Code (IaC):** Terraform (`oracle/oci` provider)
* **Configuration Management:** Ansible (installs `docker.io`, `docker-compose-v2`, configures user permissions, and prepares deployment directories)
* **CI/CD:** GitHub Actions (automated testing, Docker image build & registry push, and SSH-based deployment)

---

## Repository Structure

```text
german_helper/
├── .github/
│   └── workflows/          # CI/CD pipeline definitions (YAML)
├── ansible/                # Ansible playbooks and inventory for VM setup
├── frontend/               # React frontend application
├── terraform/              # OCI infrastructure definitions (*.tf)
├── docker-compose.yml      # Multi-container orchestration
├── .gitignore              # Excludes .terraform/, *.tfstate*, node_modules, .env
└── README.md

