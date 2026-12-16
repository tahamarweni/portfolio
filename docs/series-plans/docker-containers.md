# Series plan: from virtual machines to Kubernetes

**Series slug:** `docker-containers` (kept, so `/series/docker-containers` keeps working).

**Working title:** *Alone, Together*. It continues the first post's line, "To Share a Kernel, Yet Remain Alone". Alternatives: *Kernel to Cluster*, *Walls Without Foundations*. Changing the title means editing `title:` in `content/series/docker-containers.yml`; the URL is unaffected.

**Arc:** how isolation evolved.

1. Whole machines, each with its own kernel.
2. Processes that share one kernel but are fenced off (namespaces and cgroups).
3. Packaging those processes (images and Dockerfiles), and wiring and running them (networking and runtimes).
4. A cluster that runs thousands of them (Kubernetes).
5. How all of that is attacked and defended.

The last part ties back to the security work this site is about.

**Voice:** first person, like the existing posts. Each post states its question in the overview, builds intuition, then shows real commands and output from the owner's own lab.

**Rule:** only publish what the owner has actually done or verified. These outlines are prompts for writing, not content to publish as they stand.

## Parts

| # | Slug (planned) | Status | Title (suggestion) | Covers |
|---|---|---|---|---|
| 0 | `alone-together-overview` | new | Alone, Together: a map of isolation | Why isolation matters; the spectrum from bare metal to VMs, containers and pods; what the series will and will not cover. |
| 1 | `virtual-machines-hypervisors` | new | A Kernel of One's Own | Type 1 and type 2 hypervisors; hardware virtualization (VT-x/AMD-V); KVM and QEMU; what a VM really isolates and what it costs. |
| 2 | `containers` | **published** | To Share a Kernel, Yet Remain Alone | Linux namespaces, Docker architecture, containers as (not) Linux processes, OCI. Already written. |
| 3 | `cgroups-resource-limits` | new | Fences Have Meters | cgroups v2: CPU, memory and PIDs; what limits do and do not protect against; `docker run --memory` under the hood. |
| 4 | `images-and-layers` | new | Built in Strata | OCI image spec, layers and OverlayFS; registries and digests; why a "small" image matters for security. |
| 5 | `docker` | **draft** (placeholder) | Notes From The Dockerfile | Dockerfile instructions that matter, multi-stage builds, caching, non-root users, `.dockerignore`, common mistakes. |
| 6 | `container-networking` | new | Every Container Gets a Cable | veth pairs, the docker0 bridge, NAT and iptables, published ports, user-defined networks. Link to the existing post `switch-vs-bridge`. |
| 7 | `container-runtimes` | new | Who Actually Runs It | dockerd → containerd → runc; shims; the CRI; why Kubernetes dropped dockershim. |
| 8 | `why-kubernetes` | new | When One Host Is Not Enough | From Compose to orchestration; control plane (API server, etcd, scheduler, controllers) and node (kubelet, kube-proxy, runtime). |
| 9 | `kubernetes-workloads` | new | Desired State | Pods, ReplicaSets, Deployments, Services, Ingress; reconciliation loops; rolling updates. |
| 10 | `container-cluster-security` | new | Walls Have Doors | Capabilities, seccomp, AppArmor, rootless, classic escapes; Kubernetes RBAC, Pod Security, admission policy as code, network policies. |
| 11 | `gitops-to-the-cluster` | new | Shipping to the City | GitOps: the repository as source of truth, reconciling a cluster from Git, and how it closes the series. |

**Publish order:** 0 → 1 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 (part 2 already exists).

Twelve parts is the full arc. If that is too many:

- merge 3 into 2's sequel;
- merge 7 into 8.

## Front matter for each part

```yaml
---
title: "…"
date: "YYYY-MM-DDTHH:MM:SS.000Z"
summary: "One sentence, the question the post answers."
cover: "./featured.png"
series: "docker-containers"
seriesOrder: <#>
topic: devops
tags: ["containers", …]
---
```

The two existing posts need:

- `containers`: `seriesOrder: 2` and `cover: "./featured.png"`;
- `docker`: `seriesOrder: 5` and `cover: "./featured.png"`. It stays `draft: true` until written.

## Covers: one imaginary city

All 12 covers use the house method (`design/covers/STYLE.md`) in the series' own identity, **harbour dusk**: fog blue, harbour navy and a lamp-gold moon. As a family, each part is a structure from **one walled city**:

- isolation is architecture;
- a VM is a separate house on its own foundation;
- containers are rooms sharing one foundation;
- Kubernetes is the harbour that runs the fleet.

| # | Suggested metaphor |
|---|---|
| 0 | A skyline in cross-section: separate houses, then a terrace on one shared foundation, then towers. The whole arc in one view. |
| 1 | Two complete houses, each on its own deep foundation block, with a gap between them. |
| 2 | One long building on a single foundation, divided into rooms by walls; each room has its own window and shutter (namespaces). |
| 3 | A row of sluice gates on an aqueduct, each opened to a different height (metered flow, cgroups). |
| 4 | Stacked strata: a building whose storeys are visibly different layers, the top one lit (OverlayFS). |
| 5 | Scaffolding around a half-built tower, the plan unfolding in steps (the Dockerfile as a build recipe). |
| 6 | Houses joined by small bridges over a canal to a central bridge/lock (veth pairs to a bridge, NAT gate). |
| 7 | A water mill: a channel, a wheel and the gear house behind (dockerd → containerd → runc, power handed down). |
| 8 | A lighthouse and harbour wall overseeing many identical moorings (the control plane over its nodes). |
| 9 | A colonnade where one column is being replaced while the rest still carry the beam (rolling updates, desired state). |
| 10 | A citadel: walls with a single gatehouse and a portcullis, and an inner keep (capabilities, policy, RBAC). |
| 11 | An aqueduct carrying water from a source on the left into the city on the right (Git to cluster). |

Covers for parts not written yet are pre-rendered into `design/covers/docker-containers/out/NN-<slug>.png`. When a post is created, copy its file to `content/posts/<slug>/featured.png`.
