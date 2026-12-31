# Git: conflitos
Um conflito aparece quando os dois ramos mudaram as mesmas linhas. O Git para e pede a sua decisão. Nada foi perdido.
```
CONFLITO (conteúdo): conflito de mesclagem em suco.txt
```

## Ler os sinais {sinais}
```
3 laranjas
<<<<<<< HEAD
com gelo
=======
com mel
>>>>>>> doce
```
Entre `<<<<<<<` e `=======` está a versão do ramo em que você está. Entre `=======` e `>>>>>>>`, a do outro ramo.

## Resolver {resolver}
- Abra o arquivo e deixe o texto como deve ficar: o seu, o do outro ou uma mistura dos dois.
- Apague as três linhas de sinais.
- Prepare e conclua:
```
git add suco.txt
git commit -m "Junta mel e gelo"
```

## Desistir {desistir}
```
git merge --abort
```
Tudo volta a ser como era antes do `merge`.

## Evitar {evitar}
- Faça `git pull` antes de começar a trabalhar.
- Prefira ramos curtos, que duram poucos dias.
- Combine com o grupo quem mexe em cada parte.
