---
title: "Bash Scripting"
date: "2026-02-03T09:34:41.000Z"
summary: "My attempt to learn Bash scripting the right way."
cover: "./featured.png"
topic: "devops"
draft: true
---
> [!warning]+Disclaimer  
> This is by no means a tutorial or full course on `Bash` or scripting in general. 
> These are my notes when learning `Bash` from various resources, LLMs and practice.  

> [!note]+Background  
> Except for basic enumeration and just a succession of commands to automate some kind of configuration, I haven't written full `Bash` scripts before all by myself, so I'm learning this once for all.  

## First things first  

In our terminal, `Bash` acts as a `REPL`, which stands for `read` `eval` `print` `loop`. `Bash` is our terminal that waits for our commands to run and do the 4 tasks we just mentionned.  

`Bash` works within a directory, it's not somehow magically running somewhere in-memory or whatever. It is within a directory, and its output definetly depends on the `Working Directory`, which can be returned from `pwd` command.  

As it is the case within the terminal, `;` marks the end of an instruction, so:  

- `$ls;pwd` will execute `ls`, and then execute `pwd`.  

> [!warning] `&&` VS `;` 
>`;` is different from `&&`.  Although it feels like they do the same thing, but they don't.  
> - `&&` is the `AND`, so both conditions must be valid in order to get both functions done.  
> - `;` Doesn't necessarily need both functions to evaluate as TRUE. Here is a demo:  
> ```bash
>$ mkdir /root/lss && pwd
>mkdir: cannot create directory ‘/root/lss’: Permission denied
>$ mkdir /root/lss; pwd
>mkdir: cannot create directory ‘/root/lss’: Permission denied
>/home/salamnki/lss/one
> ```  

## Variables  

Simply, `variable=<value>` defines a variable in `Bash`, which can later be called using `$variable` or other ways.  

```bash  
my_var="Hello"
echo "$my_var" 
# Wrapping the variable with "" are a good practice to 
#avoid weird behaviour in longer bash scripts (when the value of the variable contains newline characters...etc).
```  

> [!warning]  
>- `my_var = "Hello"` Is wrong.  
>- `my_var= "Hello"` is also wrong. 
>- `echo "$my_var"` is NOT the same as `echo '$my_var'` as `echo '$my_var'` will literally print `my_var`.