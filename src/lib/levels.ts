export const LEVELS = [0, 20, 50, 100, 200, 350, 500]
export const levelOf = (strawberries: number) => LEVELS.filter((t) => strawberries >= t).length
