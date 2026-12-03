import { useRef } from "react"

export type SoundId = "campana" | "tambor" | "piano" | "lluvia" | "sirena" | "pajaro"

/**
 * Genera los sonidos con la Web Audio API, así el juego funciona
 * sin necesidad de archivos de audio ni conexión a internet.
 */
export const useSoundBank = () => {
  const ctxRef = useRef<AudioContext | null>(null)

  const getCtx = () => {
    if (!ctxRef.current) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      ctxRef.current = new Ctor()
    }
    if (ctxRef.current.state === "suspended") void ctxRef.current.resume()
    return ctxRef.current
  }

  /** Ruido blanco reutilizable */
  const noiseBuffer = (ctx: AudioContext, seconds: number) => {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    return buffer
  }

  const play = (id: SoundId) => {
    const ctx = getCtx()
    const t = ctx.currentTime
    const master = ctx.createGain()
    master.gain.value = 0.55
    master.connect(ctx.destination)

    const tone = (
      freq: number,
      start: number,
      dur: number,
      type: OscillatorType,
      peak: number
    ) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = type
      osc.frequency.setValueAtTime(freq, t + start)
      gain.gain.setValueAtTime(0.0001, t + start)
      gain.gain.exponentialRampToValueAtTime(peak, t + start + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + start + dur)
      osc.connect(gain).connect(master)
      osc.start(t + start)
      osc.stop(t + start + dur + 0.05)
      return osc
    }

    switch (id) {
      // Campana: dos parciales inarmónicos con caída larga
      case "campana":
        tone(880, 0, 1.6, "sine", 0.5)
        tone(880 * 2.76, 0, 1.2, "sine", 0.15)
        tone(880 * 5.4, 0, 0.6, "sine", 0.06)
        break

      // Tambor: golpe grave con barrido de frecuencia + chasquido
      case "tambor": {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = "sine"
        osc.frequency.setValueAtTime(160, t)
        osc.frequency.exponentialRampToValueAtTime(45, t + 0.25)
        gain.gain.setValueAtTime(0.9, t)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45)
        osc.connect(gain).connect(master)
        osc.start(t)
        osc.stop(t + 0.5)

        const click = ctx.createBufferSource()
        click.buffer = noiseBuffer(ctx, 0.08)
        const cg = ctx.createGain()
        cg.gain.setValueAtTime(0.3, t)
        cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.08)
        click.connect(cg).connect(master)
        click.start(t)
        break
      }

      // Piano: acorde de tres notas con ataque rápido
      case "piano":
        ;[523.25, 659.25, 783.99].forEach((f, i) => tone(f, i * 0.12, 1.1, "triangle", 0.3))
        break

      // Lluvia: ruido filtrado en paso alto
      case "lluvia": {
        const src = ctx.createBufferSource()
        src.buffer = noiseBuffer(ctx, 2)
        const filter = ctx.createBiquadFilter()
        filter.type = "highpass"
        filter.frequency.value = 1400
        const gain = ctx.createGain()
        gain.gain.setValueAtTime(0.0001, t)
        gain.gain.linearRampToValueAtTime(0.35, t + 0.2)
        gain.gain.setValueAtTime(0.35, t + 1.4)
        gain.gain.linearRampToValueAtTime(0.0001, t + 1.9)
        src.connect(filter).connect(gain).connect(master)
        src.start(t)
        src.stop(t + 2)
        break
      }

      // Sirena: oscilación lenta entre dos alturas
      case "sirena": {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = "sawtooth"
        osc.frequency.setValueAtTime(620, t)
        for (let i = 0; i < 3; i++) {
          osc.frequency.linearRampToValueAtTime(880, t + i * 0.6 + 0.3)
          osc.frequency.linearRampToValueAtTime(620, t + i * 0.6 + 0.6)
        }
        gain.gain.setValueAtTime(0.0001, t)
        gain.gain.linearRampToValueAtTime(0.22, t + 0.08)
        gain.gain.setValueAtTime(0.22, t + 1.6)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.85)
        osc.connect(gain).connect(master)
        osc.start(t)
        osc.stop(t + 1.9)
        break
      }

      // Pájaro: trinos agudos y rápidos
      case "pajaro": {
        const chirp = (start: number, from: number, to: number) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = "sine"
          osc.frequency.setValueAtTime(from, t + start)
          osc.frequency.exponentialRampToValueAtTime(to, t + start + 0.12)
          gain.gain.setValueAtTime(0.0001, t + start)
          gain.gain.exponentialRampToValueAtTime(0.35, t + start + 0.02)
          gain.gain.exponentialRampToValueAtTime(0.0001, t + start + 0.14)
          osc.connect(gain).connect(master)
          osc.start(t + start)
          osc.stop(t + start + 0.2)
        }
        chirp(0, 2200, 3400)
        chirp(0.18, 3000, 2100)
        chirp(0.38, 2400, 3600)
        chirp(0.56, 3200, 2300)
        break
      }
    }
  }

  /**
   * Cuatro sonidos cortos y bien diferenciados para los juegos de
   * secuencias (patrón y ritmo). Cada índice suena distinto en altura
   * y timbre para que se puedan distinguir solo de oído.
   */
  const playPad = (i: number) => {
    const ctx = getCtx()
    const t = ctx.currentTime
    const master = ctx.createGain()
    master.gain.value = 0.5
    master.connect(ctx.destination)

    const pads: { freq: number; type: OscillatorType; dur: number }[] = [
      { freq: 261.63, type: "sine", dur: 0.45 }, // Do grave
      { freq: 349.23, type: "triangle", dur: 0.45 }, // Fa
      { freq: 440.0, type: "square", dur: 0.4 }, // La
      { freq: 587.33, type: "sawtooth", dur: 0.4 }, // Re agudo
    ]
    const pad = pads[i % pads.length]

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const filter = ctx.createBiquadFilter()
    filter.type = "lowpass"
    filter.frequency.value = 2200

    osc.type = pad.type
    osc.frequency.setValueAtTime(pad.freq, t)
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.4, t + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + pad.dur)

    osc.connect(filter).connect(gain).connect(master)
    osc.start(t)
    osc.stop(t + pad.dur + 0.05)
  }

  return { play, playPad }
}
