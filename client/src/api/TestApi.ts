import api from "./axios";

const TestApi = {
	DateTest: () =>
		api
			.get<{
				name: string;
				birthday: Date;
			}>("/Test/DateTest")
			.then((res) => res.data),
};

export default TestApi;
