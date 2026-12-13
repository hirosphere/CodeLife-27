import
{
	State , st , ease , 
	dd , ef , each , Element ,
	log , times , ud ,

} from "../meh/index.js" ;


namespace DM
{
	export class Node
	{
		constructor ()
		{
			;
		}
	}
}



namespace VM
{
	export class App
	{
		constructor ()
		{
		}

		public readonly listset = times ( 7 , i => new RefList ( i ) ) ;
	}

	export class RefList
	{
		constructor ( public depth : number )
		{
			this.items = times ( 20 , pos => new NodeRef ( depth , pos ) ) ;
			this.update () ;
		}

		public update () : void
		{
			this.items.forEach
			(
				( nref , i ) => nref.bc.$ = col_bc ( this.depth , i / 20 )
			) ;
		}

		public readonly items : NodeRef [] ;
	}


	const col_bc = ( depth : number , ph : number ) : string =>
	{
		const hue = 50 + depth * 30 ;
		const lig = 0.88 + 0.12 * ( 1 - ph ) ;
		return `hsl( ${ hue } , 60% , ${ lig * 100 }% )` ;
	}

	export class NodeRef
	{
		constructor
		(
			public depth : number ,
			public pos : number ,
		)
		{
			this.title = st.ent ( `${ depth }.${ pos }` ) ;
		}

		public readonly title : st.str ;
		public readonly bc = new State.Entity ( ud , "" ) ;
		count = st.ent ( 0 ) ;
	}
}


namespace VC
{
	export const App = () : Element =>
	{
		const vm = new VM.App ;

		return ef.article
		(
			{ class : "GC" } ,
			ef.h2 ( "Ref Col Tree" ) ,
			ef.div
			(
				{ class : "NR_BODY" } ,
				ListSet ( vm.listset ) ,
			) ,
		) ;
	}

	export const ListSet = ( vm : VM.RefList [] ) : Element =>
	{
		return ef.div
		(
			{ class : "NR_LIST_SET" } ,
			... vm.map ( vm => NodeList ( vm ) ) ,
		) ;
	}

	export const NodeList = ( vm : VM.RefList ) : Element =>
	{
		return ef.ul
		(
			{ class : "NR_LIST" } ,
			... vm.items.map ( vm => NodeRef( vm ) ) ,
		) ;
	}

	const NodeRef = ( vm : VM.NodeRef ) : Element =>
	{
		return ef.div
		(
			{
				class : "NR_ITEM" ,
				style : { background : vm.bc } ,
				attrs : { title : vm.title.$ } ,
				passive : { mousemove : () => vm.count.$ ++ } ,
			} ,
			ef.span ( vm.count ) ,
			"" ,
		) ;
	}
}

export const main = ( ce : dd.target ) : void =>
{
	VC.App () .build ( ce ) ;
}
