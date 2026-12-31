# Git: enviar e receber
O remoto é a cópia do projeto em outro lugar, quase sempre no GitHub. O nome de costume é `origin`.

## Clonar {clonar}
```
git clone https://github.com/usuario/projeto.git
cd projeto
```
O clone traz todos os commits e já deixa o `origin` ligado.

## Ligar uma pasta que já existe {ligar}
Crie um repositório vazio no site e copie o endereço:
```
git remote add origin https://github.com/usuario/projeto.git
git remote -v
```

## Enviar {enviar}
Na primeira vez, use `-u` para o Git lembrar o destino. Depois, basta `git push`.
```
git push -u origin main
git push
```

## Receber {receber}
```
git pull
```
O `pull` traz os commits novos e junta com os seus. Já o `git fetch` só traz, sem juntar.

## O envio foi recusado {recusado}
A mensagem `rejected` ou `rejeitado` quer dizer que há commits no GitHub que você ainda não tem. Traga e envie de novo:
```
git pull
git push
```
> Evite `git push --force`. Ele pode apagar o trabalho dos outros.
