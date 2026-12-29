import { st , Renn , Order , Key , Element , dd , ef , each , ud , log } from "../meh/index.js" ;

export namespace vm
{
	export class Select < I >
	{
		constructor ( public readonly list : Renn < I > )
		{
			;
		}

		public readonly key : Key < I | ud > = new Key ( st.ent ( ud ) ) ;
	}

	export interface Item
	{
		title : dd.text ;
	}
}

export namespace vc
{
	export const App1 = () : Element =>
	{
		const list = [ "Il" , "I" , "Sam" , "Sa" , "O" , "Yug" , "Chil" , "Pal" ] ;
		
		const vm : vm.Select =
		{
			key : st.ent ( ud ) ,
			list : new Renn < vm.Item > ( list .map ( title => ({ title }) ) , ud ) 
		} ;

		return ef.article
		(
			ef.h2 ( "ListSel" ) ,
			ef.div
			(
				{ style : { padding : "2em" } } ,
				Select ( vm ) ,
			) ,
		) ;
	}

	export const Select = < T > ( vm : vm.Select ) : Element =>
	{
		return ef.ul
		(
			{ class : "TABS" } ,
			each ( vm.list , ( vm , o ) => Item ( o ) )
		) ;
	}

	const Item = ( o : Order < vm.Item > ) : Element =>
	{
		const vm = o.target ;

		return ef.li
		(
			{  } ,
			ef.span ( {  } , vm.title ) ,
		) ;
	}
}