# Privacidade

O Programaqui não coleta dados. Não há conta, propaganda, estatística de uso nem envio de erros.

## O que fica no computador

- **Um arquivo por perfil.** O apelido e o modo são legíveis. Progresso, resultados e preferências do perfil ficam cifrados.
- **Aparência da tela de entrada**, sem ligação com nenhum perfil.
- **Pasta `oficina`**, com o último código executado em Java, Kotlin, C#, Swift, Rust ou Node.js. Ela não é cifrada, porque os compiladores precisam ler os arquivos.
- **Pasta `janela`**, usada pelo componente web do sistema. Ele roda em modo anônimo.

Os arquivos ficam em `~/.local/share/programaqui` no Linux e em `%LOCALAPPDATA%\Programaqui\data` no Windows. Para apagar um perfil, use “Apagar este perfil” na tela da senha. Desinstalar o programa não apaga os perfis.

## O que vai para a internet

Os compiladores instalados por você são programas de outras empresas e seguem as regras delas. O Programaqui pede ao .NET que não envie dados de uso.

O próprio programa usa a internet só quando alguém aperta “Procurar atualização”: um pedido a `api.github.com` para saber o número da última versão. O GitHub recebe o endereço de internet do computador, como em qualquer acesso. Nenhum dado de perfil vai junto. Se a pessoa escolher “Atualizar agora”, o arquivo da versão nova é baixado de `github.com`.
