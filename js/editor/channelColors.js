export const CHANNEL_COLORS = [
    '#4ec9b0','#dcdcaa','#c586c0','#ce9178','#569cd6','#888888',
    '#e35b5b','#6bb0ff','#4ec9ff','#ffcc00','#ff6bcb','#6bffb2',
    '#ff8c42','#f7a8b8','#9b7ede','#725fff','#4539ad','#2d8a85',
    '#00b894','#83c94e','#bbc940','#dc9862','#b97052','#e1e7ee',
];
export const channelColor=channel=>channel.color||CHANNEL_COLORS[((channel.channel%CHANNEL_COLORS.length)+CHANNEL_COLORS.length)%CHANNEL_COLORS.length];
