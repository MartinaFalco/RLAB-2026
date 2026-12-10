import { memo, useState } from 'react'
import { CAMERAS, LIVE_URL, cameraKind } from '../config'
import CameraSetup from './CameraSetup'
import LocalCamera from './LocalCamera'

/**
 * Grilla de las cuatro cámaras HD montadas sobre las consolas.
 * Las URLs se configuran por .env (VITE_CAM_1 … VITE_CAM_4); mientras no estén
 * cargadas se muestra un placeholder para no romper la maqueta.
 */
function CameraGrid() {
  const [assignmentRevision, setAssignmentRevision] = useState(0)
  const [isAssignmentOpen, setIsAssignmentOpen] = useState(false)
  const liveVideoId = LIVE_URL.match(/youtube\.com\/embed\/([^?&#]+)/)?.[1]
  const liveWatchUrl = liveVideoId
    ? `https://www.youtube.com/watch?v=${liveVideoId}`
    : LIVE_URL

  if (LIVE_URL) {
    return (
      <figure className="camera live-camera">
        <div className="live-frame">
          <iframe
            width="1337"
            height="752"
            src={LIVE_URL}
            title="Mi transmisión"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
        <figcaption>
          <span className="rec" aria-hidden="true" />
          Vista general del laboratorio · En vivo
        </figcaption>
        <a
          className="live-link"
          href={liveWatchUrl}
          target="_blank"
          rel="noreferrer"
        >
          Abrir en YouTube
        </a>
      </figure>
    )
  }

  return (
    <>
      <CameraSetup
        cameras={CAMERAS}
        onAssignmentsChange={() => setAssignmentRevision((revision) => revision + 1)}
        onOpenChange={setIsAssignmentOpen}
      />
      <div className="camera-grid">
        {CAMERAS.map((cam) => {
          const kind = cameraKind(cam.url)
          return (
            <figure key={cam.id} className="camera">
              <div className={`camera-frame ${kind === 'local' ? 'camera-frame-local' : ''}`}>
                {kind === 'mjpeg' && <img src={cam.url} alt={`Vista en vivo: ${cam.name}`} />}
                {kind === 'iframe' && (
                  <iframe
                    src={cam.url}
                    title={cam.name}
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                )}
                {kind === 'local' && (
                  <LocalCamera
                    cameraId={cam.id}
                    selector={cam.url.slice(6)}
                    rotate={cam.rotate}
                    zoom={cam.zoom}
                    assignmentRevision={assignmentRevision}
                    paused={isAssignmentOpen}
                  />
                )}
                {kind === 'empty' && (
                  <div className="camera-empty">
                    <span className="camera-icon" aria-hidden="true">
                      📷
                    </span>
                    <span>Sin señal</span>
                    <small>Configurar VITE_CAM_{cam.id} en el archivo .env</small>
                  </div>
                )}
              </div>
              <figcaption>
                <span className={`rec ${kind === 'empty' ? 'off' : ''}`} aria-hidden="true" />
                Cámara {cam.id} · {cam.name}
              </figcaption>
            </figure>
          )
        })}
      </div>
    </>
  )
}

export default memo(CameraGrid)
