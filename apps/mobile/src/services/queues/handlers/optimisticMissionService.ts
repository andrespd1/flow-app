import AsyncStorage from '@react-native-async-storage/async-storage';
import { OPTIMISTIC_MISSIONS_KEY } from '@src/constants';

interface OptimisticMissions {
	promptIds: string[];
}

class OptimisticMissionService {
	async addPendingMission(promptId: string): Promise<void> {
		try {
			const missions = await this.loadMissions();

			if (!missions.promptIds.includes(promptId)) {
				missions.promptIds.push(promptId);
				await this.saveMissions(missions);
			}
		} catch (error) {
			console.error('Failed to add pending mission:', error);
		}
	}

	async clearPendingMission(promptId: string): Promise<void> {
		try {
			const missions = await this.loadMissions();
			missions.promptIds = missions.promptIds.filter((id) => id !== promptId);
			await this.saveMissions(missions);
		} catch (error) {
			console.error('Failed to clear pending mission:', error);
		}
	}

	async isMissionComplete(promptId: string, hasServerSubmission: boolean): Promise<boolean> {
		if (hasServerSubmission) {
			// Server has submission, clear local state if exists
			await this.clearPendingMission(promptId);
			return true;
		}

		// Check local optimistic state
		const missions = await this.loadMissions();
		return missions.promptIds.includes(promptId);
	}

	async getPendingMissions(): Promise<string[]> {
		const missions = await this.loadMissions();
		return missions.promptIds;
	}

	private async loadMissions(): Promise<OptimisticMissions> {
		try {
			const data = await AsyncStorage.getItem(OPTIMISTIC_MISSIONS_KEY);
			if (!data) {
				return { promptIds: [] };
			}
			return JSON.parse(data);
		} catch (error) {
			console.error('Failed to load optimistic missions:', error);
			return { promptIds: [] };
		}
	}

	private async saveMissions(missions: OptimisticMissions): Promise<void> {
		try {
			await AsyncStorage.setItem(OPTIMISTIC_MISSIONS_KEY, JSON.stringify(missions));
		} catch (error) {
			console.error('Failed to save optimistic missions:', error);
		}
	}
}

export const optimisticMissionService = new OptimisticMissionService();
