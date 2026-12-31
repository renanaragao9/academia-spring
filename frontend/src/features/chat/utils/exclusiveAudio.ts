let playing: HTMLAudioElement | null = null;

export async function playExclusive(audio: HTMLAudioElement): Promise<void> {
  if (playing && playing !== audio) playing.pause();
  playing = audio;
  await audio.play();
}
