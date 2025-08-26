import 'dotenv/config';
import { REST, Routes, SlashCommandBuilder } from 'discord.js';

const commands = [
  new SlashCommandBuilder()
    .setName('whitelist')
    .setDescription('Solicitar entrada na whitelist')
    .toJSON()
];

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  try {
    console.log('🚀 Iniciando deploy de comandos...');

    if (!process.env.CLIENT_ID || !process.env.GUILDID) {
      throw new Error('⚠️ CLIENT_ID ou GUILDID não definidos no .env');
    }

    await rest.put(
      Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILDID),
      { body: commands }
    );

    console.log('✅ Comandos deployados com sucesso!');
  } catch (error) {
    console.error(error);
  }
})();
