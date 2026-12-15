/** pluriel(1, 'livre') → « 1 livre », pluriel(3, 'livre') → « 3 livres » */
export const pluriel = (nombre: number, mot: string) => `${nombre} ${mot}${nombre > 1 ? 's' : ''}`;
