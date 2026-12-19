import type { Simulation } from '../types'
import { Mechanical3DSim, Induction3DSim } from './simulations/ThreeCanvas'
import { RefractionSim, PrismSim, TotalReflectionSim, LensSim } from './simulations/OpticsSims'
import { WorkPowerSim, OhmSim, SeriesSim, ParallelSim, ElectricPowerSim } from './simulations/ElectricitySims'
import { AcSim, EarthEnergySim, RenewableSim } from './simulations/WaveEnergySims'

export function SimulationView({ type }: { type: Simulation }) {
  switch (type) {
    case 'mechanical':
      return <Mechanical3DSim />
    case 'work':
      return <WorkPowerSim />
    case 'refraction':
      return <RefractionSim />
    case 'prism':
      return <PrismSim />
    case 'total':
      return <TotalReflectionSim />
    case 'lens':
      return <LensSim />
    case 'ohm':
      return <OhmSim />
    case 'series':
      return <SeriesSim />
    case 'parallel':
      return <ParallelSim />
    case 'electric':
      return <ElectricPowerSim />
    case 'induction':
      return <Induction3DSim />
    case 'ac':
      return <AcSim />
    case 'earth':
      return <EarthEnergySim />
    case 'renewable':
      return <RenewableSim />
  }
}
