import { apiFetch } from "./client";

export interface DailyActivity {
    date: string;
    count: number;
}

export interface ActivityGraphResponse {
    activity: DailyActivity[];
    total_solved: number;
}

export async function fetchUserActivity(month?: string): Promise<ActivityGraphResponse> {
    const query = month ? `?month=${encodeURIComponent(month)}` : "";
    return apiFetch(`/user/stats/activity${query}`);
}
