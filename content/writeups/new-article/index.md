---
title: "Machine"
date: "2026-08-12T09:08:45.000Z"
cover: "./featured.png"
platform: "hackthebox"
kind: "machine"
difficulty: "easy"
draft: true
---
## Kill Chain

> [!todo]+TL;DR
>  
> - 
> -   
> -   
> -   
> -   
> - 

## Enumeration  

```bash  
echo "$target " | sudo tee -a /etc/hosts
```  

### Nmap

```bash  
$ nmap -sV -sC -vv -Pn -T4 -oN _nmap $target
```



## User Flag


> [!success] User Owned
> User owned! Let's move on.


## Later Movement  

### Root Flag  

> [!success] Rooted
> Rooted! Great interesting machine. GG to the Author!
