import { FFmpeg } from '@ffmpeg/ffmpeg'
import { fetchFile, toBlobURL } from '@ffmpeg/util'

let ffmpeg = null
let loaded = false

export async function getFFmpeg(onProgress) {
  if (loaded) return ffmpeg
  ffmpeg = new FFmpeg()
  if (onProgress) ffmpeg.on('progress', onProgress)
  await ffmpeg.load({
    coreURL: await toBlobURL('/ffmpeg/ffmpeg-core.js', 'text/javascript'),
    wasmURL: await toBlobURL('/ffmpeg/ffmpeg-core.wasm', 'application/wasm'),
  })
  loaded = true
  return ffmpeg
}

export { fetchFile }
