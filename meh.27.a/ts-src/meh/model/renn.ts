import { ud , log } from "../prime.js" ;
import { Life , _REFS_ , _TERM_ } from "./life.js" ;
import { State } from "./state.js" ;


export class Renn < E >  extends Life
{
	constructor ( iv : E [] = [] , com : Life | ud )
	{
		super ( com ) ;

		this.#_orders = iv.map ( ( iv , pos ) => new RealOrder ( this , iv , pos ) ) ;
		this.#_length = new State.Entity ( this , iv.length ) ;
	}

	public get len () : number { return this.#_length.$ ; }
	public get length () : State.r < number > { return this.#_length ; }

	public get els () : E []
	{
		return this.#_orders.map ( o => o.target ) ;
	}

	public at ( pos : number ) : Order < E > | ud
	{
		return this.#_orders [ pos ] ;
	}

	public each ( fn : ( el : E , ord : Order < E > , pos : number ) => void ) : void
	{
		this.#_orders.forEach ( ( o , pos ) => fn ( o.target , o , pos ) ) ;
	}

	public override [ _TERM_ ] ( isroot : boolean ) : void
	{
		this.#_orders.length = 0 ;
		super [ _TERM_ ] ( isroot ) ;
	}

	#_orders : RealOrder < E > [] ;
	#_length : State < number > ;
}

export namespace Renn
{
	export interface Acts  extends Life.Acts
	{}


	export class Ref  extends Life.Ref
	{}
}

export interface Order < T > extends State.r < number >
{
	readonly target : T ;
}

class RealOrder < T >  extends State.Entity < number >  implements Order < T >
{
	constructor ( com : Life , target : T , pos : number )
	{
		super ( com , pos ) ;
		this.#_target = target ;
	}

	public get target () : T {  return this.#_target ;  }

	#_target : T ;
}
