import { memo, useCallback, useMemo, useState } from 'react'
import { CONSOLAS_INTERACTIVAS } from './consoles/Panels'
import { CHANNELS_BY_ID } from '../data/telemetry'

/**
 * Réplicas interactivas de las cuatro consolas, al estilo de la aplicación
 * "Hardware Test" del fabricante.
 *
 * Diferencias respecto de la app original, a propósito:
 *   · Los instrumentos muestran la telemetría en vivo del simulador.
 *   · Las maniobras de preventores piden confirmación antes de enviarse.
 *   · Forzar el valor de un instrumento solo se habilita en modo prueba.
 */

/** Controles que no se accionan sin confirmar. */
const CRITICOS = new Set(['annular', 'pipe_rams_upper', 'blind_rams', 'pipe_rams_lower', 'pipe_rams_bottom', 'ibop'])

function InteractiveConsoles({ link }) {
  const [testMode, setTestMode] = useState(false)
  const [teclado, setTeclado] = useState(null)
  const [calibracion, setCalibracion] = useState(null)
  const [confirmar, setConfirmar] = useState(null)

  const esOperador = link.role === 'operador'

  const bopValues = useMemo(
    () => ({
      pressure_regulator_select: link.controls.pressure_regulator_select,
      annular_regulator: link.controls.annular_regulator,
      rig_air: link.controls.rig_air,
      bypass: link.controls.bypass,
      annular: link.controls.annular,
      pipe_rams_upper: link.controls.pipe_rams_upper,
      blind_rams: link.controls.blind_rams,
      pipe_rams_lower: link.controls.pipe_rams_lower,
      kill_line: link.controls.kill_line,
      choke_line: link.controls.choke_line,
      pipe_rams_bottom: link.controls.pipe_rams_bottom,
    }),
    [
      link.controls.pressure_regulator_select,
      link.controls.annular_regulator,
      link.controls.rig_air,
      link.controls.bypass,
      link.controls.annular,
      link.controls.pipe_rams_upper,
      link.controls.blind_rams,
      link.controls.pipe_rams_lower,
      link.controls.kill_line,
      link.controls.choke_line,
      link.controls.pipe_rams_bottom,
    ],
  )
  const bopTelemetry = useMemo(
    () => ({
      accumulator_pressure: link.last?.accumulator_pressure,
      flowmeter: link.last?.flowmeter,
      manifold_pressure: link.last?.manifold_pressure,
      air_supply_pressure: link.last?.air_supply_pressure,
      annular_pressure: link.last?.annular_pressure,
    }),
    [
      link.last?.accumulator_pressure,
      link.last?.flowmeter,
      link.last?.manifold_pressure,
      link.last?.air_supply_pressure,
      link.last?.annular_pressure,
    ],
  )

  const chokeValues = useMemo(
    () => ({
      choke_valve: link.controls.choke_valve,
      choke_select: link.controls.choke_select,
      hydraulic_regulator: link.controls.hydraulic_regulator,
    }),
    [link.controls.choke_valve, link.controls.choke_select, link.controls.hydraulic_regulator],
  )
  const chokeTelemetry = useMemo(
    () => ({
      kill_line_pressure: link.last?.kill_line_pressure,
      presion_tuberia: link.last?.presion_tuberia,
      presion_casing: link.last?.presion_casing,
      spm1: link.last?.spm1,
      spm2: link.last?.spm2,
      total_strokes: link.last?.total_strokes,
      choke_position: link.last?.choke_position,
    }),
    [
      link.last?.kill_line_pressure,
      link.last?.presion_tuberia,
      link.last?.presion_casing,
      link.last?.spm1,
      link.last?.spm2,
      link.last?.total_strokes,
      link.last?.choke_position,
    ],
  )

  const drillerValues = useMemo(
    () => ({
      rotary_table: link.controls.rotary_table,
      rt_speed: link.controls.rt_speed,
      pump1_clutch: link.controls.pump1_clutch,
      pump2_clutch: link.controls.pump2_clutch,
      drum_clutch: link.controls.drum_clutch,
      auxiliary_brake: link.controls.auxiliary_brake,
      pump1_spm: link.controls.pump1_spm,
      pump2_spm: link.controls.pump2_spm,
      drawworks_throttle: link.controls.drawworks_throttle,
      driller_brake: link.controls.driller_brake,
    }),
    [
      link.controls.rotary_table,
      link.controls.rt_speed,
      link.controls.pump1_clutch,
      link.controls.pump2_clutch,
      link.controls.drum_clutch,
      link.controls.auxiliary_brake,
      link.controls.pump1_spm,
      link.controls.pump2_spm,
      link.controls.drawworks_throttle,
      link.controls.driller_brake,
    ],
  )
  const drillerTelemetry = useMemo(
    () => ({
      presion_bomba: link.last?.presion_bomba,
      rt_torque: link.last?.rt_torque,
      rpm: link.last?.rpm,
      spm1: link.last?.spm1,
      spm2: link.last?.spm2,
    }),
    [link.last?.presion_bomba, link.last?.rt_torque, link.last?.rpm, link.last?.spm1, link.last?.spm2],
  )

  const topDriveValues = useMemo(
    () => ({
      ibop: link.controls.ibop,
      locking_pin: link.controls.locking_pin,
      link_rotation: link.controls.link_rotation,
      clamp: link.controls.clamp,
      link_tilting: link.controls.link_tilting,
      td_operation: link.controls.td_operation,
      td_direction: link.controls.td_direction,
      td_drilling_torque: link.controls.td_drilling_torque,
      td_throttle: link.controls.td_throttle,
    }),
    [
      link.controls.ibop,
      link.controls.locking_pin,
      link.controls.link_rotation,
      link.controls.clamp,
      link.controls.link_tilting,
      link.controls.td_operation,
      link.controls.td_direction,
      link.controls.td_drilling_torque,
      link.controls.td_throttle,
    ],
  )
  const topDriveTelemetry = useMemo(
    () => ({
      td_torque: link.last?.td_torque,
      td_speed: link.last?.td_speed,
    }),
    [link.last?.td_torque, link.last?.td_speed],
  )

  const datosConsola = {
    bop: { values: bopValues, telemetry: bopTelemetry },
    choke: { values: chokeValues, telemetry: chokeTelemetry },
    driller: { values: drillerValues, telemetry: drillerTelemetry },
    topDrive: { values: topDriveValues, telemetry: topDriveTelemetry },
  }

  const aplicarControl = useCallback(
    (id, valor) => {
      link.setControl(id, valor)
      if (typeof valor === 'boolean') {
        link.pushAlarm(
          'warning',
          `Control actualizado: ${etiqueta(id)} ${valor ? 'activado' : 'desactivado'}`,
        )
      }
    },
    [link.pushAlarm, link.setControl],
  )

  const onControl = useCallback(
    (id, valor) => {
      if (!esOperador) return
      if (CRITICOS.has(id)) {
        setConfirmar({ id, valor })
        return
      }
      aplicarControl(id, valor)
    },
    [aplicarControl, esOperador],
  )

  const onAction = useCallback(
    (id) => {
      if (!esOperador) return
      link.runAction(id)
    },
    [esOperador, link.runAction],
  )

  return (
    <div className="hw">
      <div className="hw-test-panel">
        <label className="hw-test">
          <input type="checkbox" checked={testMode} onChange={(e) => setTestMode(e.target.checked)} />
          Modo prueba de hardware
        </label>
        <p className="hw-ayuda">
          Con el modo de prueba activado se puede hacer clic en un instrumento para forzar su lectura y
          verificar el cableado. Doble clic en una perilla abre su calibración.
        </p>
      </div>

      <div className="hw-consolas">
        {CONSOLAS_INTERACTIVAS.map((consola) => {
          const Panel = consola.componente
          const datos = datosConsola[consola.id]
          const actionProps = consola.id === 'bop' || consola.id === 'choke' ? { onAction } : {}

          return (
            <article key={consola.id} className="hw-panel">
              <header className="hw-head">
                <h3>{consola.titulo}</h3>
                {testMode && <span className="hw-badge">PRUEBA DE HARDWARE</span>}
                {!esOperador && <span className="hw-badge hw-badge-muted">SOLO LECTURA</span>}
              </header>
              <div className="hw-lienzo">
                <Panel
                  {...actionProps}
                  values={datos.values}
                  t={datos.telemetry}
                  onControl={onControl}
                  onInstrument={setTeclado}
                  onCalibrate={setCalibracion}
                  testMode={testMode && esOperador}
                />
              </div>
            </article>
          )
        })}
      </div>

      {teclado && (
        <Teclado
          def={teclado}
          onCancel={() => setTeclado(null)}
          onOk={(valor) => {
            link.forceInstrument(teclado.id, valor)
            setTeclado(null)
          }}
        />
      )}

      {calibracion && (
        <Calibracion
          def={calibracion}
          actual={link.calibrations?.[calibracion.id]}
          onCancel={() => setCalibracion(null)}
          onSave={(datos) => {
            link.setCalibration(calibracion.id, datos)
            setCalibracion(null)
          }}
        />
      )}

      {confirmar && (
        <Modal titulo="Confirmar maniobra" onCancel={() => setConfirmar(null)}>
          <p className="hw-confirm">
            Vas a {confirmar.valor ? 'CERRAR' : 'ABRIR'} <strong>{etiqueta(confirmar.id)}</strong> en el
            simulador.
          </p>
          <div className="hw-botones">
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                aplicarControl(confirmar.id, confirmar.valor)
                setConfirmar(null)
              }}
            >
              Confirmar
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setConfirmar(null)}>
              Cancelar
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

const ETIQUETAS = {
  annular: 'el preventor anular',
  pipe_rams_upper: 'el ram de tubería superior',
  blind_rams: 'el ram ciego',
  pipe_rams_lower: 'el ram de tubería inferior',
  pipe_rams_bottom: 'el ram de tubería inferior (bajo las líneas)',
  ibop: 'el IBOP',
}
const etiqueta = (id) => ETIQUETAS[id] || id

/* ------------------------------------------------------------------ *
 * Diálogos
 * ------------------------------------------------------------------ */

function Modal({ titulo, children, onCancel }) {
  return (
    <div className="hw-modal-fondo" onClick={onCancel} role="presentation">
      <div className="hw-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={titulo}>
        <header>{titulo}</header>
        <div className="hw-modal-cuerpo">{children}</div>
      </div>
    </div>
  )
}

/** Teclado numérico, igual al de la aplicación del fabricante. */
function Teclado({ def, onOk, onCancel }) {
  const canal = CHANNELS_BY_ID[def.id]
  const max = canal?.max ?? 99999
  const min = canal?.min ?? 0
  const [texto, setTexto] = useState('')

  const escribir = (c) => setTexto((t) => (t.length < 9 ? t + c : t))
  const valor = Number(texto)
  const valido = texto !== '' && Number.isFinite(valor) && valor >= min && valor <= max

  return (
    <Modal titulo={def.label} onCancel={onCancel}>
      <div className="teclado-valor">
        <span>{def.label}</span>
        <input value={texto} readOnly className={valido || texto === '' ? '' : 'fuera'} />
        <span>{def.unit}</span>
      </div>
      <p className="teclado-rango">
        ({min} ~ {max})
      </p>
      <div className="teclado">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '.'].map((c) => (
          <button key={c} type="button" onClick={() => escribir(c)}>
            {c}
          </button>
        ))}
        <button type="button" onClick={() => setTexto((t) => t.slice(0, -1))}>
          Back
        </button>
        <button type="button" className="teclado-ok" disabled={!valido} onClick={() => onOk(valor)}>
          Ok
        </button>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </Modal>
  )
}

/** Calibración de una perilla: recorrido útil del actuador y margen. */
function Calibracion({ def, actual, onSave, onCancel }) {
  const [datos, setDatos] = useState({
    current: actual?.current ?? 0,
    max: actual?.max ?? 0,
    min: actual?.min ?? 0,
    margin: actual?.margin ?? 1,
  })
  const [error, setError] = useState('')

  const editar = (campo, v) => setDatos((d) => ({ ...d, [campo]: v }))

  const guardar = () => {
    if (Number(datos.max) - Number(datos.min) <= 0.1) {
      setError('La diferencia entre el valor máximo y el mínimo debe ser mayor que 0,1.')
      return
    }
    onSave({ ...datos, max: Number(datos.max), min: Number(datos.min), current: Number(datos.current) })
  }

  return (
    <Modal titulo={def.label} onCancel={onCancel}>
      {['current', 'max', 'min'].map((campo) => (
        <label key={campo} className="calib-fila">
          <span>
            {{ current: 'Valor actual', max: 'Valor máximo', min: 'Valor mínimo' }[campo]}
            {def.unit ? ` (${def.unit})` : ''}:
          </span>
          <input
            type="number"
            step="0.01"
            value={datos[campo]}
            onChange={(e) => editar(campo, e.target.value)}
          />
        </label>
      ))}
      <label className="calib-fila">
        <span>Margen (%):</span>
        <select value={datos.margin} onChange={(e) => editar('margin', Number(e.target.value))}>
          {[1, 2, 3, 5, 10].map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </label>

      {error && <p className="calib-error">⚠ {error}</p>}

      <div className="hw-botones">
        <button type="button" className="btn btn-primary" onClick={guardar}>
          Guardar
        </button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </Modal>
  )
}

export default memo(InteractiveConsoles)
