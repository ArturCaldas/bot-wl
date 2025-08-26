import 'dotenv/config';

let fila = []; // Estrutura da fila em memória
let mensagemFilaId = null; // Guarda a ID da mensagem fixa no canal da fila

export async function adicionarNaFila(interaction) {
  const memberId = interaction.user.id;
  const memberTag = interaction.user.tag;

  // Checa se já está na fila
  if (fila.some(m => m.id === memberId)) {
    await interaction.reply({ content: 'Você já está na fila!', ephemeral: true });
    return;
  }

  fila.push({ id: memberId, tag: memberTag });
  await interaction.reply({ content: 'Você entrou na fila!', ephemeral: true });

  // Atualiza mensagem no canal da fila
  await atualizarMensagemFila(interaction.guild);
}

export async function removerDaFila(guild, memberId) {
  const index = fila.findIndex(m => m.id === memberId);
  if (index === -1) return;

  fila.splice(index, 1);

  // Notificar o membro
  try {
    const member = await guild.members.fetch(memberId);
    if (member) {
      const dm = await member.send('Você foi removido da fila!');
      // Apaga a mensagem após 10 segundos
      setTimeout(async () => {
        try {
          await dm.delete();
        } catch (err) {
          console.log('Não consegui apagar a mensagem no PV:', err.message);
        }
      }, 10000); // 10 segundos
    }
  } catch (err) {
    console.log('Erro ao notificar o membro:', err.message);
  }

  // Atualiza mensagem no canal
  await atualizarMensagemFila(guild);
} // <-- Faltava fechar aqui!

// Atualiza mensagem fixa no canal da fila
export async function atualizarMensagemFila(guild) {
  const canalFila = await guild.channels.fetch(process.env.CANALFILAID);
  if (!canalFila?.isTextBased()) return;

  const conteudo = fila.length > 0
    ? `**Fila de Whitelist:**\n${fila.map((m, i) => `${i + 1}. <@${m.id}>`).join('\n')}`
    : '**Fila de Whitelist:**\n**:receipt: Fila vazia**';

  // Se a mensagem já existe, edita, senão envia nova
  if (mensagemFilaId) {
    try {
      const msg = await canalFila.messages.fetch(mensagemFilaId);
      await msg.edit({ content: conteudo });
    } catch {
      const msg = await canalFila.send(conteudo);
      mensagemFilaId = msg.id;
    }
  } else {
    const msg = await canalFila.send(conteudo);
    mensagemFilaId = msg.id;
  }
}

export function verFila() {
  return [...fila];
}

