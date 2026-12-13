

export const _GET_ = Symbol () ;
export const _SET_ = Symbol () ;

export abstract class State < T >
{
	public abstract [ _GET_ ] () : T ;
}



