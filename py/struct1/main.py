import tkinter as tk

class App ( tk.Tk ) :
	def __init__ ( self ) :
		super().__init__()
		self.geometry( "500x400" )
		self.attributes ( "-zoomed" , True )
		self.title ("Struct 95")
		
		label = tk.Label ( self , text = "tk.Tkを継承したウィンドウ" )
		label.pack ( pady = 50 )

if __name__ == "__main__" :
	app = App ()
	app.mainloop ()
