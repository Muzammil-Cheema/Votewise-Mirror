import type React from "react";
import { useEffect, useRef } from "react";
import { useSidebar } from "../../contexts/sidebar";
import { Menu, X } from "lucide-react";

const OptionButton: React.FC = () => {
	const { isSidebarOpen, toggleSidebar, addProtectedRef, removeProtectedRef } =
		useSidebar();

	const optionBtnRef = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		if (optionBtnRef.current)
			addProtectedRef(optionBtnRef as React.RefObject<HTMLElement>);

		return () => {
			if (optionBtnRef.current)
				removeProtectedRef(optionBtnRef as React.RefObject<HTMLElement>);
		};
	}, [addProtectedRef, removeProtectedRef]);

	return (
		<button
			type="button"
			onClick={toggleSidebar}
			ref={optionBtnRef}
			aria-label={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
		>
			{isSidebarOpen ? <X /> : <Menu />}
		</button>
	);
};

export default OptionButton;
