import { ud , log } from "../prime.js" ;
import { Life , State , _TERM_ } from "./index.js" ;

export class Key < K >  extends State.Ref < K >
{
	constructor ( public readonly target : State < K > )
	{
		const acts : State.Acts < K > =
		{
			term : () => this [ _TERM_ ] () ,
			change : () => {}
		} ;

		super ( target , acts ) ;
	}

	public match ( key : K ) : Match < K >
	{
		let rt = this.#_matches ?.get ( key ) ;
		if ( ! rt )
		{
			rt = new RealMatch ( this.target , key , key === this.target.$ ) ;
			this.#_matches ?.set ( key , rt ) ;
		}
		return rt ;
	}

	protected update () : void
	{
		const old = this.#_current !== ud ? this.#_matches ?.get ( this.#_current ) : ud ;
		if ( old )  old.$ = false ;

		this.#_current = this.target.$ ;

		const now = this.#_matches ?.get ( this.#_current ) ;
		if ( now )  now.$ = true ;
	}

	public override [ _TERM_ ] () : void
	{
		this.#_matches = ud ;
		super [ _TERM_ ] () ;
	}

	#_matches : Map < K , RealMatch < K > > | ud = new Map ;
	#_current : K | ud ;
}

export interface Match < K >  extends State.r < boolean >
{
	readonly key : K ;
}

class RealMatch < K >  extends State.Entity < boolean >  implements Match < K >
{
	constructor ( com : Life | ud , public readonly key : K , iv : boolean )
	{
		super ( com , iv ) ;
	}
}
