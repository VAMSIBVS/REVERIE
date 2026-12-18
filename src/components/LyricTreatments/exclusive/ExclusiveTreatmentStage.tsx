import React from 'react';
import type { ConcreteLyricTreatment } from '../../../types/reverie';
import {
  AfterPartyClub,
  AriaMathVoxels,
  AsteriskAdventure,
  BanditOutlaw,
  CardiganClouds,
  CreatorGenesis,
  DreitonExploration,
  E85Velocity,
  HighestAboveReality,
  IWonderHorizon,
  LemonadeLiquidLuxury,
  LoserPsychedelic,
  MoveMonsoonPassion,
  NewDropImpact,
  NoIdeaDreamscape,
  NoPoleVelvet,
  SolaceCoastline,
  TooManyNightsCity,
  ToreUpDestruction,
  WannaBeYoursDevotion,
  YouCosmicObsession,
  type ExclusiveTreatmentProps,
} from './index';

interface ExclusiveTreatmentStageProps extends ExclusiveTreatmentProps {
  treatmentId: ConcreteLyricTreatment;
}

export const ExclusiveTreatmentStage: React.FC<ExclusiveTreatmentStageProps> = ({
  treatmentId,
  ...props
}) => {
  switch (treatmentId) {
    case 'DREAMSCAPE_NO_IDEA':
      return <NoIdeaDreamscape {...props} />;
    case 'LIQUID_LUXURY':
      return <LemonadeLiquidLuxury {...props} />;
    case 'ENDLESS_CLUB':
      return <AfterPartyClub {...props} />;
    case 'NEON_HIGHWAY_NIGHTS':
      return <TooManyNightsCity {...props} />;
    case 'VELVET_AFTER_DARK':
      return <NoPoleVelvet {...props} />;
    case 'BRUTALIST_IMPACT':
      return <NewDropImpact {...props} />;
    case 'CLOUD_MEMORY':
      return <CardiganClouds {...props} />;
    case 'OUTLAW_GRAFFITI':
      return <BanditOutlaw {...props} />;
    case 'CONTROLLED_DESTRUCTION':
      return <ToreUpDestruction {...props} />;
    case 'COSMIC_OBSESSION':
      return <YouCosmicObsession {...props} />;
    case 'PSYCHEDELIC_CIRCLES':
      return <LoserPsychedelic {...props} />;
    case 'COASTLINE_SOLACE':
      return <SolaceCoastline {...props} />;
    case 'VELOCITY_PROTOCOL':
      return <E85Velocity {...props} />;
    case 'MONSOON_PASSION':
      return <MoveMonsoonPassion {...props} />;
    case 'ABOVE_REALITY':
      return <HighestAboveReality {...props} />;
    case 'GOLDEN_HORIZON':
      return <IWonderHorizon {...props} />;
    case 'VOXEL_WONDER':
      return <AriaMathVoxels {...props} />;
    case 'GENESIS_CREATOR':
      return <CreatorGenesis {...props} />;
    case 'OCEAN_EXPLORATION':
      return <DreitonExploration {...props} />;
    case 'HOPE_ADVENTURE':
      return <AsteriskAdventure {...props} />;
    case 'MIDNIGHT_DEVOTION':
      return <WannaBeYoursDevotion {...props} />;
    default:
      return null;
  }
};
