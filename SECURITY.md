# Segurança

## Como os perfis são protegidos

- A senha nunca é gravada. Uma chave é derivada dela com Argon2id (19 MiB, 2 passadas, sal aleatório).
- Os dados usam XChaCha20-Poly1305 com uma chave aleatória por perfil. Essa chave fica guardada cifrada duas vezes: com a senha e com o código de recuperação.
- Arquivo alterado ou corrompido é recusado.
- As telas têm regras que bloqueiam conexões, páginas de fora, janelas novas e downloads.

## Como a atualização é protegida

- Só começa quando alguém pede, e só fala com `api.github.com` e `github.com`, por HTTPS. Os endereços são fixos no programa.
- O arquivo precisa ter a mesma soma SHA-256 que o GitHub registrou na publicação. Diferente disso, nada é trocado.
- Antes da troca, a versão nova precisa abrir neste computador. Se falhar, a atual continua no lugar.
- Versão mais antiga nunca é instalada por cima.
- A soma não protege se a própria conta do GitHub for invadida. Os arquivos ainda não têm assinatura digital.

## Como o código das lições é executado

- **Python** roda em WebAssembly, sem acesso aos arquivos nem à internet.
- **HTML, CSS e JavaScript** rodam em uma moldura isolada, com origem própria, sem rede e sem falar com o núcleo do programa.
- **Java, Kotlin, C#, Swift, Rust e Node.js** usam os compiladores instalados no computador. O programa só chama os executáveis de uma lista fixa, sempre com os mesmos argumentos, na pasta `oficina`. **O código que a pessoa escreve não é isolado:** ele pode tudo o que a conta do sistema pode. Há limite de tempo na compilação e na conferência, e o botão Parar encerra o programa aberto.
- O celular simulado só desenha o que o programa da pessoa descreve em texto. Essa descrição nunca vira HTML nem código da interface.
- O programa não instala linguagens. Ele mostra os comandos e abre só páginas oficiais, com endereços fixos.

## O que isso não protege

- Um computador já comprometido: um programa espião que registra teclas vê a senha.
- Senha fraca. O mínimo são 4 caracteres, para crianças conseguirem usar. Quem copiar o arquivo pode tentar adivinhar uma senha curta. Prefira uma maior e não repita uma senha importante.
- Alguém com acesso à mesma conta do sistema pode apagar os arquivos.

## Encontrou uma falha?

Use “Report a vulnerability” na aba Security do repositório, em vez de abrir um relato público.
