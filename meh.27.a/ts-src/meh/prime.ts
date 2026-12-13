
export type ud = undefined ;
export const ud = undefined ;

export const log = console.log ;

export const times = < T > ( length : number , fn : ( i : number ) => T ) : T [] =>
{
	const rt : T [] = [] ;
	for ( let i = 0 ; i < length ; i ++ )
	{
		rt [ i ] = fn ( i ) ;
	}
	return rt ;
}
