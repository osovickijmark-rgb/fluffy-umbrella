export async function sample(src: string) {
  const data = await (await fetch(src)).arrayBuffer();
  const ctx = new AudioContext({ sampleRate: 24000 });
  try {
    const audio = await ctx.decodeAudioData(data),
      rate = audio.sampleRate,
      pcm = audio.getChannelData(0).slice(0, rate * 50);
    const buf = new ArrayBuffer(44 + pcm.length * 2),
      view = new DataView(buf);
    const str = (i: number, s: string) =>
      [...s].forEach((c, k) => view.setUint8(i + k, c.charCodeAt(0)));
    const num = (i: number, v: number) => view.setUint32(i, v, true);
    str(0, "RIFF");
    num(4, buf.byteLength - 8);
    str(8, "WAVEfmt ");
    num(16, 16);
    num(20, 65537);
    num(24, rate);
    num(28, rate * 2);
    num(32, 1048578);
    str(36, "data");
    num(40, pcm.length * 2);
    pcm.forEach((v, i) =>
      view.setInt16(44 + i * 2, Math.max(-1, Math.min(v, 1)) * 32767, true),
    );
    const f = new FormData();
    f.set("sample", new Blob([buf], { type: "audio/wav" }), "sample.wav");
    return f;
  } finally {
    await ctx.close();
  }
}
