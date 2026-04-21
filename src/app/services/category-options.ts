import { CategoryOption } from '../models/category-option';
import { TriviaCategoryOption } from '../models/trivia-category-option';

const idsAndLabels = Object.keys(CategoryOption);
const numberOfOptions = idsAndLabels.length / 2;
const ids = idsAndLabels.slice(0, numberOfOptions).map((k) => parseInt(k));
const labels = idsAndLabels.slice(numberOfOptions, idsAndLabels.length);

export const CATEGORY_OPTIONS: TriviaCategoryOption[] = Array.from(new Array(numberOfOptions)).map(
  (_, index) => ({ id: ids[index], label: labels[index] }),
);
