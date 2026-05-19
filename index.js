const { Client, GatewayIntentBits, Events } = require('discord.js');
const fs = require('fs');

const client = new Client({
intents: [
GatewayIntentBits.Guilds,
GatewayIntentBits.GuildMembers
]
});

let roleData = {};
if (fs.existsSync('roles.json')) {
roleData = JSON.parse(fs.readFileSync('roles.json'));
}

function saveData() {
fs.writeFileSync('roles.json', JSON.stringify(roleData, null, 2));
}

async function updateNickname(member) {
const roles = member.roles.cache
.sort((a, b) => b.position - a.position)
.map(r => r.name);

let prefix = "";

for (const roleName of roles) {
if (roleData[roleName]) {
prefix = roleData[roleName];
break;
}
}

const username =
member.nickname ||
member.user.globalName ||
member.user.username;

let cleanName = username;

for (const t of Object.values(roleData)) {
if (cleanName.startsWith(t)) {
cleanName = cleanName.replace(t, '').trim();
}
}

const finalName = prefix
? `${prefix} ${cleanName}`
: cleanName;

if (member.nickname !== finalName) {
await member.setNickname(finalName).catch(() => {});
}
}

client.on(Events.GuildMemberUpdate, async (_, newMember) => {
updateNickname(newMember);
});

client.on(Events.InteractionCreate, async interaction => {
if (!interaction.isChatInputCommand()) return;

if (interaction.commandName === 'settitle') {
const role = interaction.options.getRole('role');
const title = interaction.options.getString('title');

roleData[role.name] = title;
saveData();

await interaction.reply(`Title untuk ${role.name} diset ke: ${title}`);
}

if (interaction.commandName === 'refresh') {
const members = await interaction.guild.members.fetch();
members.forEach(m => updateNickname(m));

await interaction.reply("All updated.");
}
});

client.once(Events.ClientReady, () => {
  console.log('Bot dynamic + priority + slash aktif');
});

client.login('process.env.TOKEN');