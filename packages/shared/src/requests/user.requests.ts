import { User } from 'src/entities';

export interface UpdateProfileRequestBody
	extends Partial<Pick<User, 'name' | 'language' | 'timezone'>> {}
