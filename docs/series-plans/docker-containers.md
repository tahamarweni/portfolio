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

## Covers: technical sheets

The covers use the series' own identity: a **technical axonometric sheet** (see `design/covers/STYLE.md` §2b, and the reference `design/covers/docker-containers/technical.html`, part 02). Each cover is an isometric diagram of that part's real mechanism, with callouts and a title block.

| # | Suggested diagram |
|---|---|
| 0 | Exploded stack: hardware → hypervisor → kernel → containers → pods, layers lifted apart |
| 1 | Two VMs, each a full stack with its own kernel slab, on one hardware plate with a hypervisor layer |
| 2 | One kernel slab, container cells with dashed namespace cages, the process as a yellow core *(done: the reference)* |
| 3 | Cells on the kernel with meter gauges and limit lines (cpu · mem · pids), one cell clipped at its limit |
| 4 | Image layers as stacked translucent-looking plates with digests, a thin writable layer on top |
| 5 | A Dockerfile as a build line: instruction steps producing layers, a multi-stage hand-off |
| 6 | Cells with veth pairs cabled to a bridge block, a NAT gate to the host port |
| 7 | A drive chain: dockerd → containerd → shim → runc → process, as linked isometric modules |
| 8 | A control-plane block (api · etcd · scheduler) wired to several node slabs |
| 9 | A Deployment: a ReplicaSet of pod cells, one being replaced, a Service routing in front |
| 10 | Security layers around a cell: capabilities, seccomp, RBAC and an admission gate as rings or walls |
| 11 | A Git repository block feeding a reconcile loop into the cluster |

Covers for parts not written yet are pre-rendered into `design/covers/docker-containers/out/NN-<slug>.png`. When a post is created, copy its file to `content/posts/<slug>/featured.png`.
