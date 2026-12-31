// Como instalar cada linguagem. O programa mostra os passos, mas quem instala é a pessoa.
// Cada passo: texto, comando para copiar (ou nada) e observação (ou nada).
const PS = ['Aperte a tecla Windows, escreva PowerShell e aperte Enter. Uma janela azul ou preta abre para receber comandos.'],
  TE = ['Abra o Terminal. No Ubuntu e no Mint, use Ctrl Alt T.'],
  REABRE = ['Quando terminar, feche e abra o Programaqui. Volte a esta lição e aperte Conferir instalação.'],
  WG = 'Se o Windows perguntar, aceite os termos com Y e confirme a permissão.';
export const LINGUAS = {
  java: {
    nome: 'Java',
    pacote: 'JDK, o kit com o compilador e a máquina virtual',
    tam: 'cerca de 200 MB para baixar',
    site: 'adoptium.net',
    w: [PS, ['Cole este comando e aperte Enter. Ele instala o OpenJDK 25, da Eclipse Adoptium.', 'winget install EclipseAdoptium.Temurin.25.JDK', WG], REABRE],
    wm: ['Abra a página oficial e baixe o instalador .msi para Windows x64.', 'Abra o arquivo baixado e siga até o fim, sem mudar as opções.', 'Feche e abra o Programaqui.'],
    l: [TE, ['No Ubuntu, no Mint e no Debian:', 'sudo apt update && sudo apt install default-jdk', 'A senha não aparece enquanto você digita. É assim mesmo.'], ['No Fedora:', 'sudo dnf install java-latest-openjdk-devel'], REABRE]
  },
  kt: {
    nome: 'Kotlin',
    pacote: 'compilador do Kotlin, que usa o JDK do Java',
    tam: 'cerca de 90 MB, mais o JDK',
    site: 'github.com/JetBrains/kotlin',
    w: [
      PS,
      ['Primeiro o JDK. Se você já fez a instalação do Java, pule este passo.', 'winget install EclipseAdoptium.Temurin.25.JDK', WG],
      ['Aperte Abrir a página oficial. No fim da página, em Assets, baixe o arquivo kotlin-compiler, que termina em .zip. Não é o que tem native no nome.'],
      ['Na pasta Downloads, clique com o botão direito no arquivo e escolha Extrair Tudo.'],
      ['Dentro da pasta extraída há uma pasta chamada kotlinc. Copie essa pasta para o disco C:. O caminho tem que ficar assim:', 'C:\\kotlinc\\bin'],
      ['Feche e abra o Programaqui. Ele procura o Kotlin nesse lugar sozinho.']
    ],
    l: [TE, ['Primeiro o JDK, se ainda não tiver. No Ubuntu, no Mint e no Debian:', 'sudo apt update && sudo apt install default-jdk'], ['Depois o Kotlin. No Ubuntu:', 'sudo snap install kotlin --classic', 'Sem o snap, baixe o .zip na página oficial e extraia na sua pasta pessoal. O programa procura em kotlinc/bin.'], REABRE]
  },
  cs: {
    nome: 'C#',
    pacote: 'SDK do .NET, o kit com o compilador do C#',
    tam: 'cerca de 220 MB para baixar',
    site: 'dotnet.microsoft.com',
    w: [PS, ['Cole este comando e aperte Enter. Ele instala o SDK do .NET 10.', 'winget install Microsoft.DotNet.SDK.10', WG], REABRE],
    wm: ['Abra a página oficial e baixe o SDK do .NET 10 para Windows x64. Escolha SDK, e não Runtime.', 'Abra o arquivo baixado e aperte Instalar.', 'Feche e abra o Programaqui.'],
    l: [TE, ['No Ubuntu e no Mint:', 'sudo apt update && sudo apt install dotnet-sdk-10.0'], ['No Fedora:', 'sudo dnf install dotnet-sdk-10.0'], REABRE]
  },
  swift: {
    nome: 'Swift',
    pacote: 'compilador do Swift. No Windows, ele usa também as ferramentas de C++ da Microsoft',
    tam: 'vários gigabytes no Windows. Reserve tempo e espaço',
    site: 'swift.org',
    w: [
      PS,
      ['Primeiro o Visual Studio Community, que é gratuito para quem estuda. O Swift usa as ferramentas de C++ dele.', 'winget install --id Microsoft.VisualStudio.2022.Community --exact', WG],
      ['Abra o Visual Studio Installer pelo menu Iniciar. Aperte Modificar, marque Desenvolvimento para desktop com C++ e aperte Modificar de novo. Esta é a parte demorada.'],
      ['Agora o Swift:', 'winget install --id Swift.Toolchain --exact'],
      ['Reinicie o computador. O Swift cria configurações que só valem depois disso.'],
      ['Abra o Programaqui, volte a esta lição e aperte Conferir instalação.']
    ],
    l: [TE, ['No Ubuntu 26.04 ou mais novo:', 'sudo apt update && sudo apt install swiftlang'], ['Em outros sistemas, aperte Abrir a página oficial, escolha Linux e siga os passos do swiftly, o instalador do Swift.'], REABRE]
  },
  rs: {
    nome: 'Rust',
    pacote: 'rustup, que instala o compilador e o cargo',
    tam: 'cerca de 300 MB para baixar',
    site: 'rust-lang.org',
    w: [
      PS,
      ['Cole este comando e aperte Enter.', 'winget install Rustlang.Rustup', WG],
      ['Feche o PowerShell e abra de novo, para ele reconhecer o rustup.'],
      ['Escolha a versão que já traz tudo o que as lições usam, sem precisar do Visual Studio:', 'rustup toolchain install stable-gnu'],
      ['E use essa versão sempre:', 'rustup default stable-gnu', 'Se você já tem o Visual Studio com C++, pode pular estes dois comandos.'],
      REABRE
    ],
    l: [TE, ['O Rust precisa de um ligador, a peça que monta o executável. No Ubuntu, no Mint e no Debian:', 'sudo apt update && sudo apt install build-essential curl'], ['Depois o rustup. Quando ele perguntar, aperte Enter:', "curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh"], REABRE]
  },
  node: {
    nome: 'Node.js',
    pacote: 'Node.js LTS, a versão com correções por mais tempo. Já traz o npm',
    tam: 'cerca de 30 MB para baixar',
    site: 'nodejs.org',
    w: [PS, ['Cole este comando e aperte Enter.', 'winget install OpenJS.NodeJS.LTS', WG], REABRE],
    wm: ['Abra a página oficial e baixe o instalador .msi da versão LTS.', 'Abra o arquivo baixado e siga até o fim, sem mudar as opções.', 'Feche e abra o Programaqui.'],
    l: [TE, ['No Ubuntu, no Mint e no Debian:', 'sudo apt update && sudo apt install nodejs npm'], ['No Fedora:', 'sudo dnf install nodejs'], REABRE]
  }
};
