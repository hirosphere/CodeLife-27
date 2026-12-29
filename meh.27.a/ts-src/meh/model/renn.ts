import { ud , log } from "../prime.js" ;
import { Life , _COM_ , _REFS_ , _TERM_ , PolyRefr } from "./life.js" ;
import { State } from "./state.js" ;


export class Renn < E >  extends Life
{
	constructor ( iv : E [] = [] , com : Life | ud )
	{
		super ( com ) ;

		this.#_orders = iv.map ( ( iv , pos ) => new RealOrder ( this , iv , pos ) ) ;
		this.#_length = new State.Entity ( this , iv.length ) ;
	}

	public override ref ( acts : Renn.Acts , refr ? : PolyRefr ) : void
	{
		const ref = new Renn.Ref ( this, acts , refr ) ;
		this [ _REFS_ ].add ( ref ) ;
		ref.acts.create ?.( { start : 0 , next : this.len } ) ;
	}

	public add ( e : E , pos = this.len ) : Order < E >
	{
		pos = this.rpos ( pos ) ;
		const o = new RealOrder ( this , e , pos ) ;
		this.#_orders.splice ( pos , 0 , o ) ;

		this.update ( pos + 1 ) ;
		this [ _REFS_ ] .forEach
		(
			ref => ref.acts.create ?.( { start : pos , next : pos + 1 } )
		) ;

		// log ( `[Renn] add ${ pos }` )

		return o ;
	}

	public delete ( start : number , next : number = start + 1 ) : void
	{
		start = this.rpos ( start ) ;
		next = this.rpos ( next ) ;

		log ( `[Renn] delete()` , start , next )

		if ( next <= start )  return ;


		this.note_delete ( start , next ) ;
		const del = this.#_orders.splice ( start , next - start ) ;
		for ( const o of del )  Life.term ( o ) ;
		this.update ( start ) ;
	}

	public clear () : void
	{
		this.note_delete ( 0 , this.len ) ;
		this.#_orders.forEach ( o => Life.term ( o ) ) ;
		this.#_orders.length = 0 ;
		this.#_length.$ = 0 ;
	}

	public get els () : E []
	{
		return this.#_orders.map ( o => o.target ) ;
	}

	public get length () : State.r < number > { return this.#_length ; }

	public at ( pos : number ) : Order < E > | ud
	{
		return this.#_orders [ pos ] ;
	}

	public each
	(
		op :
		(
			el : E ,
			ord : Order < E > ,
			pos : number		
		) => void
	) : void
	{
		this.#_orders.forEach
		(
			( o , pos ) => op ( o.target , o , pos )
		) ;
	}

	public override [ _TERM_ ] ( isroot : boolean ) : void
	{
		this.#_orders.length = 0 ;
		super [ _TERM_ ] ( isroot ) ;
	}

	/* */

	protected update ( start : number ) : void
	{
		this.#_length.$ = this.#_orders.length ;

		let o : State.num | ud ;
		for ( let pos = start ; o = this.#_orders [ pos ] ; pos ++ )
		{
			o.$ = pos ;
		}
	}

	protected note_create ( start : number , next : number ) : void
	{
		this [ _REFS_ ] .forEach ( ref => ref.acts.create ?.( { start , next } ) ) ;
	}

	protected note_sort ( start : number , next : number ) : void
	{
		this [ _REFS_ ] .forEach ( ref => ref.acts.sort ?.( { start , next } ) ) ;
	}

	protected note_delete ( start : number , next : number ) : void
	{
		this [ _REFS_ ] .forEach ( ref => ref.acts.delete ?.( { start , next } ) ) ;
	}

	protected rpos ( pos : number ) : number
	{
		return pos > this.len ? this.len : pos < 0 ? 0 : pos ;
	}

	protected rrng ( start : number , next : number ) : [ start : number , next : number ]
	{
		start = this.rpos ( start ) ;
		next = this.rpos ( next ) ;
		return start <= next ? [ start , next ] : [ next , start ] ;
	}

	protected get len () : number { return this.#_length.$ ; }

	#_orders : RealOrder < E > [] ;
	#_length : State < number > ;

	public override [ _REFS_ ] = new Set < Renn.Ref < E > > ;
}

export namespace Renn
{
	export interface Acts  extends Life.Acts
	{
		create ? : ( range : range ) => void ;
		sort ? : ( range : range ) => void ;
		delete ? : ( range : range ) => void ;
	}

	export interface range
	{
		start : number ;
		next : number ;
	}


	export class Ref < E >  extends Life.Ref
	{
		constructor
		(
			protected src : Renn < E > | ud ,
			public acts : Acts ,
			protected refr ? : PolyRefr
		)
		{ super ( src , acts , refr ) ; }
	}
}

export interface Order < E > extends State.r < number >
{
	target : E ;

	delete () : void ;
}

class RealOrder < E >  extends State.Entity < number >  implements Order < E >
{
	constructor ( com : Renn < E > , public target : E , pos : number )
	{
		super ( com , pos ) ;
	}

	public delete () :void
	{
		renn ( this ) ?.delete ( this.$ ) ;
	}
}

const renn = < E > ( o : RealOrder < E > ) : Renn < E > | ud => o [ _COM_ ] instanceof Renn ? o [ _COM_ ] : ud ; 
