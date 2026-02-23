export interface Settings {
  textModel: string;
  imageModel: string;
}

export interface Project {
  id: string;
  name: string;
  keyword: string;
  secondaryContent?: string;
  articleGoal?: string;
  toneOfVoice?: string;
  topicType?: string;
  articleLength?: string;
  createdAt: number;
  data?: {
    keywordMap?: string;
    outline?: string;
    article?: string;
    facebook?: string;
    zalo?: string;
    images?: string[];
  };
}
