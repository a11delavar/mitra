---
title: Serviços de notificação
description: Envie seus lembretes para o ntfy ou o Apprise.
---

Além dos navegadores que mostram seus [lembretes](reminders.md), o Mitra pode enviá-los a um serviço que você mantém ou já usa: um tópico do [ntfy](https://ntfy.sh) ou uma API do [Apprise](https://github.com/caronc/apprise-api). É assim que os lembretes chegam a uma cadeia de notificações sua, ou a um celular onde o Mitra não está instalado.

Para avisar as suas automações quando lembretes chegarem e entradas mudarem, adicione um [webhook](webhooks.md).

## Adicionar um serviço

Abra **Configurações → Notificações**, escolha **Adicionar** em **Dispositivos e serviços** e depois o serviço. Preencha o endereço e escolha **Adicionar**. O Mitra envia na hora um lembrete de teste, para a lista mostrar logo se ele chegou.

Um serviço recebe todos os lembretes, como cada dispositivo, escritos no idioma e no fuso horário do navegador em que você o adicionou. Ele aparece na mesma lista que seus dispositivos, onde o menu **⋯** dele o renomeia, envia outro teste ou o remove. Abaixo do nome, a lista mostra quando chegou o último lembrete, ou por que o último não chegou, como `HTTP 401`.

> [!CAUTION]
> Um serviço recebe os títulos, os horários e os locais das suas entradas. No ntfy.sh público, um tópico não tem senha: qualquer pessoa que saiba ou adivinhe o nome dele pode ler todos os lembretes enviados para lá. Escolha um nome longo e aleatório, ou use um servidor próprio que peça um token de acesso.

## ntfy

Digite o endereço do tópico, como `https://ntfy.sh/meus-lembretes`, ou o mesmo no seu próprio servidor. Se o tópico for protegido, informe um token de acesso (`tk_…`) ou `usuário:senha`.

Tocar na notificação abre a entrada.

No iOS, o ntfy só entrega na hora pelo ntfy.sh. Se você mantém seu próprio servidor ntfy, defina `upstream-base-url: "https://ntfy.sh"` no `server.yml` dele, ou os lembretes podem chegar com horas de atraso.

## Apprise

Digite o endereço da sua API do Apprise, como `http://apprise:8000`. Depois, uma das duas:

- informe a **Chave de configuração** de uma configuração salva lá e, se quiser, uma **Tag** para alcançar só alguns dos serviços dela, ou
- deixe a chave vazia e informe as **URLs do Apprise** dos serviços a notificar, separadas por espaços.

Se a sua API do Apprise pedir uma senha, informe-a como `usuário:senha` em **Credenciais**. O Apprise não tem botões, então o link para a entrada fica na última linha da mensagem.

## Automações e a API

Onde as pessoas [entram com uma conta](sso.md), um token de acesso de **Configurações → IA** vale para toda a API, não só para as [ferramentas de IA](ai-connectors.md). Envie-o como `Authorization: Bearer mitra_…`; um token só de leitura só pode ler. Sem login, a API não precisa de token.

## Quando um lembrete não chega

Se um serviço não responde, ou responde com um erro do servidor, o Mitra tenta de novo depois de 5 segundos, 30 segundos e 2 minutos, mas nunca mais de cinco minutos depois do início da entrada: um lembrete que chega depois do evento é pior do que nenhum. Respostas como `401` ou `404` não são repetidas, porque não se resolvem sozinhas; a lista as mostra até você corrigir o serviço ou o endereço dele. O Mitra nunca remove um serviço por conta própria.

O Mitra não segue redirecionamentos, então informe o endereço em que o serviço responde.

## No servidor

Os links precisam do endereço público do Mitra, [`MITRA_URL`](configuration.md#set-the-public-url). Sem ele, o Mitra usa o endereço pelo qual foi acessado por último e, enquanto ninguém o tiver aberto, envia os lembretes sem links.

Um serviço pode estar na sua própria rede, como o ntfy em `http://192.168.1.20`. Num servidor em que pessoas que você não conhece podem entrar, [`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on) limita os serviços a endereços públicos nas portas padrão. A demo pública não envia nada a serviços.
