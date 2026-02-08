import { motion } from 'framer-motion';
import { Trophy, AlertCircle, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { cn, getConfidenceColor, getConfidenceLabel } from '../lib/utils';
import type { Team, Venue, Prediction } from '@shared/types';

interface PredictionResultProps {
  prediction: Prediction;
  team1: Team;
  team2: Team;
  venue: Venue;
}

export default function PredictionResult({
  prediction,
  team1,
  team2,
  venue,
}: PredictionResultProps) {
  const predictedTeam = prediction.predictedWinnerId === team1.id ? team1 : team2;
  const prob1 = Math.round(prediction.winProbabilityTeam1 * 100);
  const prob2 = Math.round(prediction.winProbabilityTeam2 * 100);
  const confidence = prediction.confidence || Math.max(prob1, prob2);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <Card className="overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-50/30 pb-4">
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-blue-600" />
            Prediction Result
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {/* Winner Section */}
          <motion.div
            className="mb-6 text-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <p className="text-sm text-gray-500 mb-2">Predicted Winner</p>
            <div className="flex items-center justify-center gap-3">
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: predictedTeam.primaryColor }}
              />
              <h2 className="text-2xl font-bold">{predictedTeam.name}</h2>
            </div>
            <Badge
              variant={confidence >= 70 ? 'success' : confidence >= 50 ? 'warning' : 'secondary'}
              className="mt-2"
            >
              {getConfidenceLabel(confidence)} Confidence ({confidence}%)
            </Badge>
          </motion.div>

          {/* Probability Bars */}
          <div className="space-y-4 mb-6">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: team1.primaryColor }}
                  />
                  {team1.shortName}
                </span>
                <span className="font-mono">{prob1}%</span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: team1.primaryColor }}
                  initial={{ width: 0 }}
                  animate={{ width: `${prob1}%` }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: team2.primaryColor }}
                  />
                  {team2.shortName}
                </span>
                <span className="font-mono">{prob2}%</span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: team2.primaryColor }}
                  initial={{ width: 0 }}
                  animate={{ width: `${prob2}%` }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                />
              </div>
            </div>
          </div>

          {/* Match Details */}
          <div className="border-t border-gray-200 pt-4 space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <TrendingUp className="h-4 w-4 text-gray-400" />
              <span className="text-gray-500">Venue:</span>
              <span>{venue.name}, {venue.city}</span>
            </div>
            {venue.pitchType && (
              <div className="flex items-center gap-2 text-sm">
                <AlertCircle className="h-4 w-4 text-gray-400" />
                <span className="text-gray-500">Pitch:</span>
                <Badge variant="outline">{venue.pitchType}</Badge>
              </div>
            )}
          </div>

          {/* Explanation */}
          {prediction.explanation && (
            <motion.div
              className="mt-4 p-3 bg-gray-50 rounded-lg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              <p className="text-sm text-gray-600">{prediction.explanation}</p>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
