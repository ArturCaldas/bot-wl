import 'dotenv/config';
import { Client, GatewayIntentBits, Partials, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { adicionarNaFila, removerDaFila, atualizarMensagemFila } from './fila.js';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ],
  partials: [Partials.Channel]
});

client.once('ready', async () => {
  console.log(`🤖 Bot online como ${client.user.tag}`);

  // Envia mensagem fixa com botão no canal de solicitação de entrevista
  const canalSolicitar = await client.channels.fetch(process.env.CANALSOLICITARID);
  if (canalSolicitar?.isTextBased()) {
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('solicitar_wl')
        .setLabel('📋 Solicitar Entrevista')
        .setStyle(ButtonStyle.Primary)
    );

    // Verifica se já existe uma mensagem enviada para não duplicar
    const mensagens = await canalSolicitar.messages.fetch({ limit: 10 });
    const mensagemExistente = mensagens.find(msg => msg.author.id === client.user.id && msg.components.length > 0);
    
    if (!mensagemExistente) {
      await canalSolicitar.send({ content: 'Clique no botão abaixo para solicitar a entrevista:', components: [row] });
    }
  }
});

// Interações de comando e botão
client.on('interactionCreate', async (interaction) => {
  // Comando /whitelist
  if (interaction.isChatInputCommand() && interaction.commandName === 'whitelist') {
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('solicitar_wl')
        .setLabel('📋 Solicitar Entrevista')
        .setStyle(ButtonStyle.Primary)
    );

    await interaction.reply({ content: 'Clique no botão para entrar na fila:', components: [row], ephemeral: true });
  }

  // Botão
  if (interaction.isButton() && interaction.customId === 'solicitar_wl') {
    const cargoVerificadoId = process.env.CARGOVERIFICADOID;

    // Checa se o usuário já tem o cargo de verificado
    const member = await interaction.guild.members.fetch(interaction.user.id);
    if (member.roles.cache.has(cargoVerificadoId)) {
      await interaction.reply({ content: 'Você já está verificado e não pode solicitar a whitelist.', ephemeral: true });
      return;
    }

    await adicionarNaFila(interaction);
  }
});

// Atualização de membro (verifica cargos)
client.on('guildMemberUpdate', async (oldMember, newMember) => {
  const cargoVerificadoId = process.env.CARGOVERIFICADOID;
  const tinhaCargo = oldMember.roles.cache.has(cargoVerificadoId);
  const temCargo = newMember.roles.cache.has(cargoVerificadoId);

  if (!tinhaCargo && temCargo) {
    await removerDaFila(newMember.guild, newMember.id);
  }
});

client.login(process.env.TOKEN);