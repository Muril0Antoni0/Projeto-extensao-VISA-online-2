# VISA Londrina

Aplicacao web para registro de vistorias sanitarias da Diretoria de Vigilancia Sanitaria da Prefeitura Municipal de Londrina.

O projeto foi desenvolvido como uma interface demonstrativa responsiva para uso em escritorio e dispositivos moveis, incluindo fluxo completo de vistoria, evidencias fotograficas, assinatura digital e geracao de laudo.

## Funcionalidades

- Login de fiscais e acesso rapido para perfis de teste.
- Lista e busca de estabelecimentos da rota de fiscalizacao.
- Registro automatico de data, horario e coordenadas GPS.
- Checklists por tipo de estabelecimento:
  - Alimentos
  - Farmacia
  - Servicos
  - Hospitalar
- Avaliacao individual dos itens como conforme ou irregular.
- Classificacao automatica do nivel de irregularidade.
- Captura de fotos pela camera, envio pela galeria ou uso de evidencias de exemplo.
- Observacoes tecnicas e motivos padronizados para irregularidades.
- Assinatura digital do responsavel no local.
- Geracao de laudo oficial com dados da vistoria e evidencias.
- Impressao ou exportacao do laudo como PDF pelo navegador.
- Indicacao de status online/offline.
- Persistencia local da fila de vistorias com `localStorage`.
- Interface responsiva para celular, inclusive modo paisagem.

## Tecnologias

- HTML5
- CSS3
- JavaScript puro
- API de Geolocalizacao do navegador
- API de Camera/getUserMedia
- Canvas para assinatura digital
- LocalStorage para armazenamento local

Nao existem dependencias externas, gerenciador de pacotes ou processo de build.

## Estrutura do projeto

```text
visa-londrina-app/
├── index.html       # Estrutura das telas e modais
├── css/
│   └── style.css    # Estilos, responsividade e layout de impressao
├── js/
│   └── app.js       # Estado, navegacao, checklists e persistencia
└── README.md
```

## Como executar

Como o projeto utiliza apenas arquivos estaticos, abra `index.html` diretamente no navegador ou utilize um servidor local.

Com Python instalado:

```powershell
cd "c:\Users\rebec\OneDrive\Área de Trabalho\visa-londrina-app"
python -m http.server 8000
```

Acesse `http://localhost:8000`.

Tambem pode ser utilizado o Live Server do VS Code.

## Acesso de demonstracao

O usuario e a senha ja vem preenchidos no formulario:

- Usuario: `ana.santos`
- Senha: `12345678`

A tela tambem oferece atalhos rapidos para:

- Ana Santos - Agente Sanitario
- Marcos Lima - Supervisora

No ambiente de demonstracao, qualquer usuario nao vazio pode acessar ao enviar o formulario. A senha nao realiza validacao contra um servidor.

## Fluxo de uso

1. Entre no sistema.
2. Selecione um estabelecimento da lista ou use a busca.
3. Confirme os dados exibidos e escolha o tipo de checklist.
4. Inicie a vistoria.
5. Avalie todos os itens.
6. Para itens irregulares, selecione o motivo e registre uma foto e/ou observacao.
7. Informe o nome e o CPF/CNPJ do responsavel pelo estabelecimento.
8. Recolha a assinatura digital.
9. Conclua o processo e gere o laudo oficial.
10. Use **Imprimir / Salvar PDF** para gerar uma copia em PDF.

## Armazenamento e modo offline

Ao concluir uma vistoria, o registro completo e mantido no navegador pela chave `visa_londrina_queue` do `LocalStorage`.

A quantidade de registros pendentes aparece no menu como **FILA OFFLINE**. A fila pode ser consultada enquanto o navegador estiver com ou sem conexao.

Neste momento, a sincronizacao com um banco de dados ou API nao esta implementada. O botao de sincronizacao apenas informa que os registros continuam armazenados localmente.

## Permissoes do navegador

Algumas funcionalidades exigem permissao ou contexto seguro:

- **Geolocalizacao:** pode solicitar autorizacao de localizacao. Se recusada ou indisponivel, o sistema usa coordenadas demonstrativas.
- **Camera:** normalmente exige conexao HTTPS ou `localhost` e autorizacao do navegador.
- **Impressao/PDF:** depende dos recursos da janela de impressao do navegador.
- **LocalStorage:** os dados pertencem ao perfil e origem do navegador; limpar os dados do site remove a fila.

## Limitacoes atuais

- Nao possui autenticao real com backend.
- Nao envia dados para um servidor.
- Nao sincroniza registros entre dispositivos.
- O dados de estabelecimentos e checklists sao fixos no codigo.
- Evidencias podem aumentar o uso de armazenamento do navegador.
- O sistema nao deve ser usado em producao sem implementar seguranca, API, banco de dados e auditoria.

## Personalizacao

- Estabelecimentos: alterar o array `state.establishments` em `js/app.js`.
- Checklists: alterar o objeto `state.checklists` em `js/app.js`.
- Motivos de irregularidade: alterar `MOTIVOS_IRREGULARIDADE` em `js/app.js`.
- Aparencia: ajustar `css/style.css`.
