export interface IBearerToken {
	verify<T = boolean>(token: string): Promise<T>;
	verify<T = boolean>(token: string, secret: string): Promise<T>;
}

export interface IBasicAuth {
	verify<T = boolean>(token: string): Promise<T>;
	verify<T = boolean>(token: string, username: string, password: string): Promise<T>;
}
