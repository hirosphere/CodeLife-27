import { Life , State , ud } from "./index.js" ;

const g1 = console.log ;


/* class Renn */

export class Renn < E >  extends Life
{
	public add ( e : E ) : void
	{}

	public clear () : void
	{}

	/*  */

	private es : Order < E > [] = [] ;
}

export namespace Renn
{
	export interface Acts  extends Life.Acts
	{}
}


/* class Order */

export class Order < E >  extends State.Entity < number >
{
	constructor
	(
		readonly target : E ,
		pos : number
	)
	{
		super ( pos ) ;
	}
}
