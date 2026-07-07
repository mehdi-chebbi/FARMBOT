export class CreateRecommendationDto {
    
  diseaseCropId: number;
  recommendationText: string;
  substanceId: number;
  dose: number;
  tasks: string;
  frequence: number;
  doseUnit?: string;
}
